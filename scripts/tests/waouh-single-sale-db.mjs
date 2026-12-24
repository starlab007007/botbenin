import {PGlite} from '@electric-sql/pglite';import {readFile} from 'node:fs/promises';import assert from 'node:assert/strict';
const db=new PGlite();const q=async(s,p)=>(await db.query(s,p)).rows;
await db.exec(`create role anon;create role authenticated;create role service_role;
create table waouh_articles(id uuid primary key default gen_random_uuid(),status text default 'active',source_channel text,ai_attributes jsonb default '{}',updated_at timestamptz);
create table waouh_buyer_profiles(id uuid,source_channel text);
create table waouh_deals(article_id uuid,status text);
create table waouh_convergence_components(id uuid primary key default gen_random_uuid(),kind text,source_ref text);
create table waouh_convergence_agreements(component_id uuid primary key,status text default 'proposed',terms jsonb,owner_accepted_at timestamptz,provider_accepted_at timestamptz);
create view waouh_signal_fabric as
 select 'article:'||a.id fabric_id,case when a.source_channel='partner'::text then 'C4'::text when a.source_channel=any(array['waouh_app'::text,'whatsapp'::text,'web'::text,'mobile'::text,'flutter'::text]) then 'C2'::text else 'C0'::text end contactability_level from waouh_articles a
 union all select 'buyer:'||b.id,case when b.source_channel=any(array['waouh_app'::text,'whatsapp'::text,'web'::text,'mobile'::text,'flutter'::text]) then 'C2'::text else 'C0'::text end from waouh_buyer_profiles b;`);
const migration=await readFile('supabase/migrations/20261224120000_waouh_single_sale_and_published_listings.sql','utf8');
await db.exec(migration);await db.exec(migration); // rejouable
const article=async(attrs={})=>(await q("insert into waouh_articles(source_channel,ai_attributes) values('status',$1) returning id",[attrs]))[0].id;
const room=async(ref,quantity=1,kind='product')=>{const id=(await q('insert into waouh_convergence_components(kind,source_ref) values($1,$2) returning id',[kind,ref]))[0].id;await q('insert into waouh_convergence_agreements(component_id,terms) values($1,$2)',[id,{quantity}]);return id};
const set=(id,sql)=>q(`update waouh_convergence_agreements set ${sql} where component_id=$1`,[id]);
const accept=async id=>{await set(id,'owner_accepted_at=now()');await set(id,'provider_accepted_at=now()');await set(id,"status='accepted'")};
const status=async id=>(await q('select status from waouh_articles where id=$1',[id]))[0].status;
const refused=id=>assert.rejects(accept(id),/article_reserved/);

let a=await article(),one=await room('article:'+a),two=await room('article:'+a);
await accept(one);assert.equal(await status(a),'reserved');await refused(two);
await set(one,"status='rejected',owner_accepted_at=null,provider_accepted_at=null");assert.equal(await status(a),'active');
await accept(two);await set(two,"status='completed'");assert.equal(await status(a),'sold');await refused(await room('article:'+a));

a=await article({quantity:3});one=await room('article:'+a,2);two=await room(`sale:${a}:buyer:${crypto.randomUUID()}`,1);
await accept(one);assert.equal(await status(a),'active');await refused(await room('article:'+a,2));
await accept(two);assert.equal(await status(a),'reserved');await set(one,"status='completed'");assert.equal(await status(a),'reserved');await set(two,"status='completed'");assert.equal(await status(a),'sold');

a=await article();await q("insert into waouh_deals values($1,'awaiting_confirmation')",[a]);await q("update waouh_articles set status='reserved' where id=$1",[a]);await refused(await room('article:'+a));
a=await article();const s1=await room('article:'+a,1,'service'),s2=await room('article:'+a,1,'service');await accept(s1);await accept(s2);assert.equal(await status(a),'active');
await accept(await room('external:'+crypto.randomUUID()));
assert.ok((await q('select contactability_level l from waouh_signal_fabric')).every(r=>r.l==='C2'));
await db.close();console.log('Single sale passed: reserve, refuse, release, stock, services, legacy deal; published listings are contactable.');
