-- Consent from the authenticated WhatsApp sender. Only hashes and evidence IDs are stored here.
create table public.waouh_whatsapp_preferences (
  phone_hash text primary key check (phone_hash ~ '^[0-9a-f]{64}$'),
  state text not null check (state in ('opt_in','revoked')),
  message_hash text not null check (message_hash ~ '^[0-9a-f]{64}$'),
  recorded_at timestamptz not null default now()
);
alter table public.waouh_whatsapp_preferences enable row level security;
revoke all on public.waouh_whatsapp_preferences from public, anon, authenticated;
grant select, insert, update on public.waouh_whatsapp_preferences to service_role;

-- Keep the existing irreversible withdrawal rule. A weaker import cannot overwrite an opt-in.
create or replace function public.waouh_avatar_preserve_optout()
returns trigger language plpgsql security definer set search_path='' as $$
declare preference text;
begin
  if new.value_hash is not null and new.channel in ('phone','whatsapp') then
    select state into preference from public.waouh_whatsapp_preferences where phone_hash=new.value_hash;
  end if;
  if preference='revoked' or (tg_op='UPDATE' and old.consent_state='revoked') or exists(
    select 1 from public.waouh_entity_contacts where value_hash=new.value_hash and consent_state='revoked'
  ) then
    new.consent_state:='revoked';
    new.contactability_level:='C0';
    new.verification_status:='revoked';
    new.is_whatsapp_reachable:=false;
  elsif preference='opt_in' and new.consent_state not in ('revoked','partner_contract') then
    new.consent_state:='opt_in';
    if tg_op='INSERT' or old.consent_state not in ('opt_in','partner_contract') then
      new.is_whatsapp_reachable:=true;
      new.verification_status:='verified';
      new.verified_at:=now();
      if new.channel='whatsapp' then new.contactability_level:='C4'; end if;
    elsif new.verification_status not in ('verified','reachable','unreachable') then
      new.is_whatsapp_reachable:=old.is_whatsapp_reachable;
      new.verification_status:=old.verification_status;
      new.verified_at:=old.verified_at;
      new.contactability_level:=old.contactability_level;
    end if;
  elsif tg_op='UPDATE' and old.consent_state in ('opt_in','partner_contract')
    and new.consent_state not in ('revoked','opt_in','partner_contract') then
    new.consent_state:=old.consent_state;
    new.verified_at:=old.verified_at;
    new.contactability_level:=old.contactability_level;
  end if;
  return new;
end $$;

create function public.waouh_record_whatsapp_preference(p_phone_hash text,p_state text,p_message_hash text)
returns text language plpgsql security invoker set search_path='' as $$
declare actual text;
begin
  if p_phone_hash is null or p_phone_hash !~ '^[0-9a-f]{64}$'
    or p_message_hash is null or p_message_hash !~ '^[0-9a-f]{64}$'
    or p_state is null or p_state not in ('opt_in','revoked') then
    raise exception 'invalid_whatsapp_preference' using errcode='22023';
  end if;
  if p_state='opt_in' and exists(select 1 from public.waouh_entity_contacts
    where value_hash=p_phone_hash and consent_state='revoked') then
    p_state:='revoked';
  end if;
  -- Write consent first. The dispatcher consults this record even without a contact ID.
  insert into public.waouh_whatsapp_preferences(phone_hash,state,message_hash)
  values (p_phone_hash,p_state,p_message_hash)
  on conflict (phone_hash) do update
    set state=excluded.state,message_hash=excluded.message_hash,recorded_at=now()
    where waouh_whatsapp_preferences.state <> 'revoked'
      and waouh_whatsapp_preferences.state <> excluded.state;
  select state into actual from public.waouh_whatsapp_preferences where phone_hash=p_phone_hash;
  update public.waouh_entity_contacts set consent_state=case when actual='revoked' then 'revoked' else consent_state end
    where value_hash=p_phone_hash and channel in ('phone','whatsapp')
      and (actual='revoked' and consent_state<>'revoked'
        or actual='opt_in' and consent_state not in ('revoked','opt_in','partner_contract'));
  return actual;
end $$;
revoke all on function public.waouh_record_whatsapp_preference(text,text,text) from public,anon,authenticated;
grant execute on function public.waouh_record_whatsapp_preference(text,text,text) to service_role;

-- A private, bounded live check for the rooms shown by authenticated discovery.
create function public.waouh_discovery_contactable_rooms(p_signals uuid[])
returns table(signal_id uuid) language sql stable security invoker set search_path='' as $$
  select s.id from public.waouh_external_commerce_signals s
  where cardinality(p_signals)<=200 and s.id=any(p_signals) and s.status='active'
    and (s.expires_at is null or s.expires_at>now())
    and exists(
      select 1 from public.waouh_entity_contacts c
      where c.entity_id=s.entity_id and c.value_encrypted is not null
        and c.consent_state in ('opt_in','partner_contract')
        and (c.channel='whatsapp' or (c.channel='phone' and c.is_whatsapp_reachable))
    )
$$;
revoke all on function public.waouh_discovery_contactable_rooms(uuid[]) from public,anon,authenticated;
grant execute on function public.waouh_discovery_contactable_rooms(uuid[]) to service_role;

-- Only a previously approved free direct source, on its existing schedule and quota.
create function public.waouh_collection_claim_pilot(p_target uuid)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare target public.waouh_collection_targets; job jsonb; existing_job uuid;
begin
  select t.* into target from public.waouh_collection_targets t
    join public.waouh_radar_sources s on s.id=t.radar_source_id
    join public.waouh_collection_policies p on p.provider=t.provider
    where t.id=p_target and t.enabled and t.handler='site' and t.provider='public_feed' and not p.paused
      and (p.cooldown_until is null or p.cooldown_until<=now())
      and s.active and s.type='site' and s.config->>'automation_authorized'='true'
      and s.config->>'collection_transport'='direct'
    for update of t skip locked;
  if target.id is null then return null; end if;
  if exists(select 1 from public.waouh_collection_jobs where target_id=target.id and status='running' and lease_until>now()) then
    return null;
  end if;
  select id into existing_job from public.waouh_collection_jobs
    where target_id=target.id and (status='queued' or (status='running' and lease_until<=now())) and provider=target.provider and handler=target.handler and not inline
      and not_before<=now()
    order by created_at desc for update skip locked limit 1;
  if existing_job is not null then return public.waouh_collection_claim(existing_job); end if;
  if target.next_due_at>now() then return null; end if;
  job:=public.waouh_collection_enqueue(target.provider,target.handler,'watch',
    'target:'||target.id||':'||extract(epoch from target.next_due_at)::bigint,
    jsonb_build_object('source_id',target.radar_source_id,'query',target.query),null,null,target.id,false);
  return public.waouh_collection_claim((job->>'id')::uuid);
end $$;
revoke all on function public.waouh_collection_claim_pilot(uuid) from public,anon,authenticated;
grant execute on function public.waouh_collection_claim_pilot(uuid) to service_role;

-- Read only the scheduling state. Cron commands may contain privileged configuration.
create function guardian_private.external_pilot_targets()
returns text[] language sql stable security definer set search_path='' as $$
  select coalesce(array_agg(substr(jobname,length('waouh-collection-pilot-')+1)),'{}'::text[])
  from cron.job where active and jobname like 'waouh-collection-pilot-%'
$$;
revoke all on function guardian_private.external_pilot_targets() from public,anon,authenticated;
grant execute on function guardian_private.external_pilot_targets() to service_role;

create index waouh_room_guest_outbound_metrics
  on public.waouh_outbound_queue((payload->>'room_id'))
  where template='deal_room_guest_outreach' and payload->>'first_contact'='true';

create function public.waouh_guardian_external_commerce()
returns jsonb language sql stable security invoker set search_path='' as $$
with signal_rows as (
  select s.source_key,s.intent,s.observed_at,
    exists(select 1 from public.waouh_entity_contacts c
      where c.entity_id=s.entity_id and c.value_encrypted is not null and c.consent_state in ('opt_in','partner_contract')
        and (c.channel='whatsapp' or (c.channel='phone' and c.is_whatsapp_reachable))) as contactable
  from public.waouh_external_commerce_signals s
  where s.status='active' and s.source_key<>'waouh_app' and (s.expires_at is null or s.expires_at>now())
), inventory as (
  select source_key,intent,count(*) as indexed,
    count(*) filter (where observed_at>=now()-interval '7 days') as fresh,
    count(*) filter (where observed_at>=now()-interval '7 days' and contactable) as contactable
  from signal_rows group by source_key,intent
), rooms as (
  select r.*, c.kind, c.provider_id,
    regexp_replace(r.source_ref,'^sale:[^:]+:','') as origin_ref
  from public.waouh_deal_room_links r
  join public.waouh_convergence_components c on c.id=r.id
  where r.created_at>=now()-interval '30 days'
), room_steps as (
  select r.id,
    case when r.origin_ref ~ '^(article|buyer):' then 'waouh'
      when s.source_key='waouh_app' then 'waouh'
      when r.origin_ref ~ '^(external|legacy_external|catalog|radar):' then 'external' else 'unknown' end as origin,
    coalesce(s.source_key,split_part(r.origin_ref,':',1)) as source_key,
    case when r.source_ref like 'sale:%' then 'sell'
      when r.mandate->>'strategy'='job' then 'prestation'
      when r.kind='service' then 'service'
      when r.kind='announcement' then 'opportunity'
      else 'product' end as journey,
    case when r.mandate_revision>0 and (r.control_mode='bot' or ev.delegated) then 'bot' else 'manual' end as control,
    r.control_mode='paused' as paused,
    r.blocked_reason is not null or coalesce(q.permission_blocked,false) as blocked,
    (g.joined_at is not null or g.last_inbound_at is not null or ev.response
      or (r.provider_id is not null and r.provider_id<>public.waouh_room_guest_actor())) as connected,
    coalesce(q.sent,false) as sent,
    coalesce(q.delivered,false) as delivered,
    coalesce(q.failed,false) as failed,
    g.last_inbound_at is not null or ev.response as replied,
    a.id is not null as proposed,
    coalesce(a.status in ('accepted','completed'),false) as agreed
  from rooms r
  left join public.waouh_external_commerce_signals s on 'external:'||s.id::text=r.origin_ref
  left join public.waouh_room_guests g on g.room_id=r.id
  left join public.waouh_convergence_agreements a on a.component_id=r.id
  cross join lateral (
    select coalesce(bool_or(event_type in ('delegate','resume_bot')),false) as delegated,
      coalesce(bool_or(event_type in ('message','propose','accept','reject') and actor_id<>r.owner_id),false) as response
    from public.waouh_room_events where room_id=r.id
  ) ev
  cross join lateral (
    select bool_or(sent_at is not null or status in ('sent','delivered','read')) as sent,
      bool_or(status in ('delivered','read') or payload->>'room_delivery_status' in ('delivered','read')) as delivered,
      bool_or(status='failed' or payload->>'room_delivery_status'='failed') as failed,
      bool_or(last_error in ('contact_permission_unavailable','cold_outreach_requires_explicit_consent','waiting:cold_outreach_disabled')) as permission_blocked
    from public.waouh_outbound_queue
    where template='deal_room_guest_outreach' and payload->>'first_contact'='true' and payload->>'room_id'=r.id::text
  ) q
), funnel as (
  select origin,source_key,journey,control,count(*) as rooms,
    count(*) filter(where connected) as connected,count(*) filter(where sent) as sent,
    count(*) filter(where delivered) as delivered,count(*) filter(where failed) as failed,
    count(*) filter(where replied) as replied,count(*) filter(where proposed) as proposed,
    count(*) filter(where agreed) as agreed,count(*) filter(where paused) as paused,count(*) filter(where blocked) as blocked
  from room_steps group by origin,source_key,journey,control
), collection_schedule as (
  select public.waouh_guardian_collectors_enabled() as gates, guardian_private.external_pilot_targets() as pilot
), collectors as (
  select t.id,t.label,t.last_success_at,
    case when not t.enabled or p.paused or (
      not (t.id::text=any(schedule.pilot)) and
      not coalesce((schedule.gates->>(case when t.handler='apify' then 'apify' else 'site' end))::boolean,false)
    ) then 'paused'
      when t.last_outcome in ('failed','blocked') then t.last_outcome
      when t.last_success_at is null then 'unknown'
      when t.last_success_at<now()-make_interval(mins=>greatest(60,t.interval_minutes*2)) then 'stale'
      when t.last_outcome='empty' then 'empty'
      else 'fresh' end as state
  from public.waouh_collection_targets t
  join public.waouh_collection_policies p on p.provider=t.provider
  cross join collection_schedule schedule
  where t.handler in ('site','apify','feed')
)
select jsonb_build_object(
  'inventory',coalesce((select jsonb_agg(to_jsonb(i) order by fresh desc,source_key,intent) from inventory i),'[]'::jsonb),
  'rooms',coalesce((select jsonb_agg(to_jsonb(f) order by rooms desc,origin,source_key,journey,control) from funnel f),'[]'::jsonb),
  'collectors',coalesce((select jsonb_agg(to_jsonb(c) order by label) from collectors c),'[]'::jsonb),
  'opt_ins',(select count(*) from public.waouh_whatsapp_preferences where state='opt_in'),
  'withdrawals',(select count(*) from public.waouh_whatsapp_preferences where state='revoked')
)
$$;
revoke all on function public.waouh_guardian_external_commerce() from public,anon,authenticated;
grant execute on function public.waouh_guardian_external_commerce() to service_role;
