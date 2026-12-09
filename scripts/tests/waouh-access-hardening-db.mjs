import {PGlite} from '@electric-sql/pglite';import {readFile} from 'node:fs/promises';import assert from 'node:assert/strict';
const db=new PGlite();
await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;create schema auth;
create function auth.uid() returns uuid language sql as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
create function auth.jwt() returns jsonb language sql as $$select jsonb_build_object('role',current_setting('request.jwt.claim.role',true))$$;
create function public.is_admin(uuid) returns boolean language sql as $$select coalesce($1='00000000-0000-4000-8000-000000000009'::uuid,false)$$;
grant usage on schema auth to anon,authenticated,service_role;
create table bot_owners(id uuid,user_id uuid);create table bots(id uuid,owner_id uuid);
create table anonymous_visitor_sessions(bot_id uuid,session_token text,is_active boolean,started_at timestamptz);
create function repair_system_final() returns integer language sql security definer as $$select 1$$;
create function get_chat_history_final(p_bot_id uuid,p_session_token text default null,p_bot_user_id uuid default null,p_limit int default 100) returns table(secret text) language plpgsql security definer as $$BEGIN RETURN QUERY select 'private message'::text; END;$$;
create function get_unified_chat_history(p_bot_id uuid,p_session_token text default null,p_bot_user_id uuid default null,p_limit int default 100) returns table(secret text) language plpgsql security definer as $$BEGIN RETURN QUERY select 'private message'::text; END;$$;
create function get_admin_dashboard_stats() returns table(secret integer) language sql security definer as $$select 42;\n$$;
create function get_bot_detailed_history(bot_uuid uuid,owner_uuid uuid,limit_count int default 100,offset_count int default 0) returns table(secret text) language sql security definer as $$select 'private'::text$$;
create function mark_all_notifications_read(p_user_id uuid) returns integer language plpgsql security definer as $$BEGIN RETURN 1; END;$$;`);
await db.exec(await readFile('supabase/migrations/20261209121430_rpc_access_hardening.sql','utf8'));
const owner='00000000-0000-4000-8000-000000000001',other='00000000-0000-4000-8000-000000000002',bot=crypto.randomUUID(),oid=crypto.randomUUID(),token='anon_'+crypto.randomUUID();
await db.query('insert into bot_owners values($1,$2)',[oid,owner]);await db.query('insert into bots values($1,$2)',[bot,oid]);await db.query('insert into anonymous_visitor_sessions values($1,$2,true,now())',[bot,token]);
const login=async(role,uid='')=>{await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.role',$2,false)",[uid,role]);await db.exec('set role '+role);};
const history=(t=null)=>db.query('select * from get_chat_history_final($1,$2,null,100)',[bot,t]);
await login('anon');await assert.rejects(history(),/history_access_denied/);await assert.rejects(history('guess'),/history_access_denied/);assert.equal((await history(token)).rows.length,1);await assert.rejects(db.query('select repair_system_final()'),/permission denied/);assert.equal((await db.query('select * from get_admin_dashboard_stats()')).rows.length,0);
await login('authenticated',other);await assert.rejects(history(),/history_access_denied/);assert.equal((await db.query('select * from get_bot_detailed_history($1,$2)',[bot,oid])).rows.length,0);await assert.rejects(db.query('select mark_all_notifications_read($1)',[owner]),/actor_access_denied/);
await login('authenticated',owner);assert.equal((await history()).rows.length,1);assert.equal((await db.query('select * from get_bot_detailed_history($1,$2)',[bot,oid])).rows.length,1);await db.query('select mark_all_notifications_read($1)',[owner]);
await login('authenticated','00000000-0000-4000-8000-000000000009');assert.equal((await db.query('select * from get_admin_dashboard_stats()')).rows.length,1);
await login('service_role');assert.equal((await db.query('select repair_system_final()')).rows[0].repair_system_final,1);
await db.exec('reset role');await db.query("update anonymous_visitor_sessions set started_at=now()-interval '25 hours'");await login('anon');await assert.rejects(history(token),/history_access_denied/);
// Legacy helpers remain usable inside trusted RPCs, but cannot be called directly
// with arbitrary session values by visitors or unrelated signed-in accounts.
await db.exec('reset role');
const legacyNames=['reconcile_bot_user_session_token','reconcile_session_final','save_message_final','create_bot_user_if_not_exists'];
for(const name of legacyNames) await db.exec(`create function public.${name}(uuid,text) returns integer language sql security definer as $$select 1$$;`);
await db.exec(`create function public.audit_trusted_session_fixture() returns integer language sql security definer as $$select public.reconcile_session_final(null,'trusted session')$$;`);
await db.exec(await readFile('supabase/migrations/20261209171257_legacy_session_rpc_direct_access.sql','utf8'));
for(const role of ['anon','authenticated']) {
 await login(role,role==='authenticated'?other:'');
 for(const name of legacyNames) await assert.rejects(db.query(`select public.${name}(null,'%')`),/permission denied/);
 assert.equal((await db.query('select audit_trusted_session_fixture() value')).rows[0].value,1);
}
await login('service_role');
for(const name of legacyNames) assert.equal((await db.query(`select public.${name}(null,'trusted session') value`)).rows[0].value,1);
await db.close();console.log('Access matrix passed: visitor/session expiry/user A/user B/admin/service; no cross-owner history, no visitor repair or notification mutation; legacy session direct calls denied, trusted callers preserved.');
