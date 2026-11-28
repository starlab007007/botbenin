import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
await db.exec(`
  create role anon;
  create role authenticated;
  create role service_role bypassrls;
  create schema guardian_private;
  create schema cron;
  grant usage on schema guardian_private to service_role;
  create table cron.job(jobname text,active boolean);
  create function public.waouh_guardian_collectors_enabled() returns jsonb language sql as
  $$select '{"site":false,"apify":false}'::jsonb$$;
  create table public.waouh_entity_contacts (
    entity_id uuid, channel text, value_hash text, value_encrypted text,
    consent_state text default 'unknown', contactability_level text default 'C1',
    verification_status text default 'observed', is_whatsapp_reachable boolean, verified_at timestamptz
  );
  create function public.waouh_avatar_preserve_optout() returns trigger language plpgsql as $$begin return new; end$$;
  create trigger waouh_avatar_preserve_optout before insert or update on public.waouh_entity_contacts
  for each row execute function public.waouh_avatar_preserve_optout();
  create table public.waouh_external_commerce_signals (
    id uuid, entity_id uuid, source_key text, intent text, status text default 'active',
    observed_at timestamptz default now(), expires_at timestamptz
  );
  create function public.waouh_room_guest_actor() returns uuid language sql as
  $$select '00000000-0000-4000-8000-0000000ae01e'::uuid$$;
  create table public.waouh_convergence_components (id uuid, kind text, provider_id uuid);
  create table public.waouh_deal_room_links (
    id uuid, source_ref text, owner_id uuid, mandate jsonb default '{}', control_mode text default 'manual',
    mandate_revision int default 0, blocked_reason text, created_at timestamptz default now()
  );
  create table public.waouh_room_guests (room_id uuid, joined_at timestamptz, last_inbound_at timestamptz);
  create table public.waouh_convergence_agreements (id uuid, component_id uuid, status text);
  create table public.waouh_room_events (room_id uuid, event_type text, actor_id uuid);
  create table public.waouh_outbound_queue (template text, status text, last_error text, sent_at timestamptz, payload jsonb);
  create table public.waouh_collection_targets (
    id uuid, provider text, handler text, radar_source_id uuid, label text, enabled boolean,
    interval_minutes int, query text, next_due_at timestamptz default now(), last_success_at timestamptz, last_outcome text
  );
  create table public.waouh_collection_policies (provider text, paused boolean, cooldown_until timestamptz);
  create table public.waouh_radar_sources (id uuid, active boolean, type text, config jsonb);
  create table public.waouh_collection_jobs (
    id uuid, target_id uuid, provider text, handler text, status text, inline boolean,
    created_at timestamptz default now(), not_before timestamptz default now(), lease_until timestamptz
  );
  create function public.waouh_collection_claim(p_id uuid) returns jsonb language sql as
  $$update public.waouh_collection_jobs set status='running', lease_until=now()+interval '1 minute' where id=p_id
    returning jsonb_build_object('id',id,'target_id',target_id)$$;
  create function public.waouh_collection_enqueue(text,text,text,text,jsonb,uuid,uuid,uuid,boolean) returns jsonb language sql as
  $$insert into public.waouh_collection_jobs(id,target_id,provider,handler,status,inline)
    values(gen_random_uuid(),$8,$1,$2,'queued',$9) returning jsonb_build_object('id',id)$$;
  grant select,insert,update on all tables in schema public to service_role;
`);
await db.exec(await readFile(new URL("../../supabase/migrations/20261128193000_waouh_guardian_external_commerce.sql", import.meta.url), "utf8"));

const one = async (sql, args = []) => (await db.query(sql, args)).rows[0];
const hash = "b".repeat(64);
const other = "c".repeat(64);
const message = "d".repeat(64);
const entity = crypto.randomUUID();
const sale = crypto.randomUUID();
const buy = crypto.randomUUID();
const service = crypto.randomUUID();
const actor = crypto.randomUUID();
const signal = crypto.randomUUID();
const otherSignal = crypto.randomUUID();
const target = crypto.randomUUID();
const unapproved = crypto.randomUUID();

for (const role of ["anon", "authenticated"]) {
  await db.exec(`set role ${role}`);
  await assert.rejects(one("select public.waouh_guardian_external_commerce()"));
  await assert.rejects(one("select public.waouh_record_whatsapp_preference($1,'opt_in',$2)", [hash, message]));
  await assert.rejects(one("select public.waouh_collection_claim_pilot($1)", [target]));
  await db.exec("reset role");
}
await db.exec("set role service_role");
const stats = async () => (await one("select public.waouh_guardian_external_commerce() data")).data;
const record = async (state, value = hash) =>
  (await one("select public.waouh_record_whatsapp_preference($1,$2,$3) state", [value, state, message])).state;

await db.query("insert into public.waouh_external_commerce_signals(id,entity_id,source_key,intent) values ($1,$2,'pilot','SELL'),($3,$2,'pilot','BUY')", [signal, entity, otherSignal]);
await db.query("insert into public.waouh_entity_contacts(entity_id,channel,value_hash,value_encrypted,consent_state) values ($1,'phone',$2,'fixture','public_business')", [entity, hash]);
assert.equal((await stats()).inventory.every(r => r.fresh === 1 && r.contactable === 0), true);
assert.equal(await record("opt_in"), "opt_in");
const eligible = async () => (await db.query("select signal_id from public.waouh_discovery_contactable_rooms($1)", [[signal, otherSignal]])).rows;
assert.equal((await eligible()).length, 2);
await db.query("insert into public.waouh_entity_contacts(entity_id,channel,value_hash,value_encrypted) values ($1,'whatsapp',$2,'fixture')", [entity, hash]);
await db.query("update public.waouh_entity_contacts set consent_state='unknown', verification_status='observed' where value_hash=$1", [hash]);
assert.equal((await one("select count(*)::int n from public.waouh_entity_contacts where consent_state='opt_in' and is_whatsapp_reachable")).n, 2);
assert.equal((await stats()).inventory.every(r => r.contactable === 1), true);
assert.equal(await record("revoked"), "revoked");
assert.equal((await eligible()).length, 0);
assert.equal(await record("opt_in"), "revoked");
assert.equal((await stats()).inventory.every(r => r.contactable === 0), true);
await db.query("insert into public.waouh_entity_contacts(entity_id,channel,value_hash,value_encrypted,consent_state) values ($1,'whatsapp',$2,'fixture','revoked')", [entity, other]);
assert.equal(await record("opt_in", other), "revoked");

await db.query("insert into public.waouh_convergence_components(id,kind) values ($1,'product'),($2,'product'),($3,'service')", [sale, buy, service]);
await db.query("insert into public.waouh_deal_room_links(id,source_ref,owner_id,mandate_revision) values ($1,'sale:article:external:'||$4::text,$6,1),($2,'external:'||$5::text,$6,1),($3,'external:'||$5::text,$6,0)", [sale, buy, service, otherSignal, signal, actor]);
await db.query("insert into public.waouh_room_events values ($1,'delegate',$3),($2,'delegate',$3)", [sale, buy, actor]);
await db.query("insert into public.waouh_outbound_queue values ('deal_room_guest_outreach','sent',null,now(),jsonb_build_object('room_id',$1::uuid,'first_contact',true,'room_delivery_status','delivered')),('deal_room_guest_outreach','sent',null,now(),jsonb_build_object('room_id',$2::uuid,'first_contact',true)),('deal_room_guest_outreach','failed','contact_permission_unavailable',null,jsonb_build_object('room_id',$3::uuid,'first_contact',true))", [sale, buy, service]);
await db.query("update public.waouh_convergence_components set provider_id=public.waouh_room_guest_actor() where id in ($1,$2)", [sale, buy]);
await db.query("insert into public.waouh_room_guests values ($1,now(),now())", [sale]);
await db.query("insert into public.waouh_convergence_agreements values (gen_random_uuid(),$1,'accepted')", [sale]);
const rooms = (await stats()).rooms;
assert.equal(rooms.find(row => row.journey === "sell").agreed, 1);
assert.equal(rooms.find(row => row.journey === "sell").control, "bot");
assert.equal(rooms.find(row => row.journey === "product").delivered, 0);
assert.equal(rooms.find(row => row.journey === "product").sent, 1);
assert.equal(rooms.find(row => row.journey === "product").connected, 0);
assert.equal(rooms.find(row => row.journey === "sell").connected, 1);
assert.equal(rooms.find(row => row.journey === "service").blocked, 1);
assert.equal(rooms.find(row => row.journey === "service").control, "manual");

await db.query("insert into public.waouh_collection_policies(provider,paused) values ('public_feed',false)");
await db.query(`insert into public.waouh_radar_sources values ($1,true,'site','{"automation_authorized":true,"collection_transport":"direct"}'),($2,true,'site','{"collection_transport":"direct"}')`, [target, unapproved]);
await db.query("insert into public.waouh_collection_targets(id,provider,handler,radar_source_id,label,enabled,interval_minutes,last_success_at) values ($1,'public_feed','site',$1,'Pilot',true,90,now()),($2,'public_feed','site',$2,'Other',true,90,now())", [target, unapproved]);
assert.equal((await stats()).collectors.find(row => row.id === target).state, "paused");
const claim = async id => (await one("select public.waouh_collection_claim_pilot($1) job", [id])).job;
assert.equal(await claim(unapproved), null);
assert.equal((await claim(target)).target_id, target);
assert.equal(await claim(target), null);
await db.exec("reset role");
await db.query("insert into cron.job values ('waouh-collection-pilot-'||$1::text,true)", [target]);
assert.equal((await stats()).collectors.find(row => row.id === target).state, "fresh");
assert.equal((await stats()).collectors.find(row => row.id === unapproved).state, "paused");
await db.close();
console.log("Consent, withdrawal, delivery evidence, room cohorts and single-source pilot verified.");
