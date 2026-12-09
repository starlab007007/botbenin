import {PGlite} from '@electric-sql/pglite';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const db=new PGlite();
await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;
create table waouh_users(id uuid primary key,auth_user_id uuid);
create table device_tokens(id uuid primary key,user_id uuid);
create table waouh_notifications(id uuid primary key,user_id uuid,sent_at timestamptz default now(),read_at timestamptz,delivery_status text,push_sent_at timestamptz);
create function waouh_room_guest_actor() returns uuid language sql as $$select null::uuid$$;
grant select on waouh_notifications,waouh_users,device_tokens to service_role;`);
await db.exec(await readFile('supabase/migrations/20261209120726_push_delivery_evidence.sql','utf8'));
const user=crypto.randomUUID(),auth=crypto.randomUUID(),device=crypto.randomUUID(),other=crypto.randomUUID(),n=crypto.randomUUID();
await db.query('insert into waouh_users values ($1,$2)',[user,auth]);
await db.query('insert into device_tokens values ($1,$2),($3,$4)',[device,auth,other,crypto.randomUUID()]);
await db.query("insert into waouh_notifications(id,user_id,delivery_status) values($1,$2,'recorded')",[n,user]);
const claim=async(d=device)=>(await db.query('select waouh_claim_push($1,$2) ok',[n,d])).rows[0].ok;
for(const role of ['anon','authenticated']){await db.exec('set role '+role);await assert.rejects(claim(),/permission denied/);await assert.rejects(db.query('select * from waouh_push_deliveries'),/permission denied/);await db.exec('reset role');}
await db.exec('set role service_role');assert.equal(await claim(other),false);assert.equal(await claim(),true);assert.equal(await claim(),false);
await db.query("update waouh_push_deliveries set status='accepted',accepted_at=now() where notification_id=$1",[n]);assert.equal(await claim(),false);
await db.exec('reset role');assert.equal((await db.query('select push_sent_at from waouh_notifications where id=$1',[n])).rows[0].push_sent_at,null,'claim never sets a sending timestamp');
for(const status of ['unknown','invalid','rejected']){await db.query('update waouh_push_deliveries set status=$1 where notification_id=$2',[status,n]);assert.equal(await claim(),false);}
await db.query("update waouh_push_deliveries set status='failed',next_attempt_at=now()-interval '1 second' where notification_id=$1",[n]);assert.equal(await claim(),true);assert.equal(await claim(),false);
await db.query("update waouh_push_deliveries set status='failed',attempts=3,next_attempt_at=now()-interval '1 second' where notification_id=$1",[n]);assert.equal(await claim(),false);
await db.query('delete from waouh_push_deliveries where notification_id=$1',[n]);
await db.query("update waouh_notifications set delivery_status='needs_review' where id=$1",[n]);assert.equal(await claim(),false);
await db.query("update waouh_notifications set delivery_status='recorded',sent_at=now()-interval '11 minutes' where id=$1",[n]);assert.equal(await claim(),false);
await db.close();console.log('Push ledger: role isolation, device ownership, atomic claims, no false sent timestamp, bounded retry and no ambiguous replay passed.');
