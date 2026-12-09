import {PGlite} from '@electric-sql/pglite';import {readFile} from 'node:fs/promises';import assert from 'node:assert/strict';
const db=new PGlite();await db.exec(`create role anon;create role authenticated;create role service_role;
create table waouh_cache(cache_key text primary key,value jsonb);
create table waouh_articles(id int,price numeric,currency text,title text,model text,city text,status text,expires_at timestamptz,last_verified_at timestamptz,ai_attributes jsonb);
create table waouh_unified_catalog(id int,prix_min numeric,prix_max numeric,devise text,titre text,ville text,is_active bool,verified bool,last_seen_at timestamptz,expires_at timestamptz,raw_payload jsonb);
create table waouh_radar_signals(id int,intent text,price numeric,raw_text text,city text,status text,captured_at timestamptz,raw_payload jsonb,promoted_article_id uuid);
create table waouh_data_records(id int,source_deleted bool,admin_state text,admin_patch jsonb);`);
await db.exec(await readFile('supabase/migrations/20261209155719_price_evidence_cache_invalidation.sql','utf8'));
await db.exec(await readFile('supabase/migrations/20261209163342_price_evidence_all_source_changes.sql','utf8'));
await db.exec(`insert into waouh_articles(id,price) values(1,300);insert into waouh_unified_catalog(id,prix_min) values(1,300);insert into waouh_radar_signals(id,price) values(1,300);insert into waouh_data_records(id,source_deleted,admin_state) values(1,false,'active');insert into waouh_cache values('unrelated:keep','{}');`);
for(const statement of ["update waouh_articles set price=350 where id=1","update waouh_unified_catalog set is_active=false where id=1","update waouh_radar_signals set status='deleted' where id=1","update waouh_data_records set source_deleted=true where id=1","update waouh_radar_signals set intent='BUY' where id=1"]){
 await db.exec(`insert into waouh_cache values('price_evidence_v4:test','{}')`);await db.exec(statement);
 assert.equal((await db.query("select count(*)::int n from waouh_cache where cache_key like 'price_evidence_v4:%'")).rows[0].n,0);
 assert.equal((await db.query("select count(*)::int n from waouh_cache where cache_key='unrelated:keep'")).rows[0].n,1);
}
assert.equal((await db.query("select has_function_privilege('anon','waouh_invalidate_price_evidence_cache()','EXECUTE') allowed")).rows[0].allowed,false);
await db.close();console.log('Price cache invalidation passed: price edit, withdrawal, radar deletion and moderation; unrelated caches and RPC restrictions preserved.');
