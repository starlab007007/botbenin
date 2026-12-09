-- Provider acceptance, device delivery and reading are deliberately separate facts.
alter table public.waouh_notifications add column if not exists push_completed_at timestamptz;
create table if not exists public.waouh_push_deliveries (
 notification_id uuid not null references public.waouh_notifications(id) on delete cascade,
 device_token_id uuid not null,
 status text not null check(status in ('sending','accepted','failed','unknown','invalid','rejected')),
 attempts integer not null default 1 check(attempts between 1 and 3),
 lease_until timestamptz,
 next_attempt_at timestamptz,
 provider_message_id text,
 last_error text,
 accepted_at timestamptz,
 updated_at timestamptz not null default now(),
 primary key(notification_id,device_token_id)
);
alter table public.waouh_push_deliveries enable row level security;
revoke all on public.waouh_push_deliveries from public,anon,authenticated;
grant select,insert,update,delete on public.waouh_push_deliveries to service_role;
create or replace function public.waouh_claim_push(p_notification uuid,p_device uuid)
returns boolean language sql volatile security invoker
set search_path=pg_catalog,public as $$
 with claim as (
 insert into public.waouh_push_deliveries(notification_id,device_token_id,status,lease_until)
 select n.id,d.id,'sending',now()+interval '2 minutes'
 from public.waouh_notifications n
 join public.waouh_users u on u.id=n.user_id
 join public.device_tokens d on d.user_id=u.auth_user_id
 where n.id=p_notification and d.id=p_device and n.read_at is null
 and n.sent_at>now()-interval '10 minutes' and n.push_completed_at is null
 and (n.delivery_status is null or n.delivery_status in ('recorded','queued','delivered'))
 on conflict(notification_id,device_token_id) do update set
 status='sending',attempts=waouh_push_deliveries.attempts+1,lease_until=now()+interval '2 minutes',updated_at=now()
 where waouh_push_deliveries.status='failed' and waouh_push_deliveries.attempts<3
 and waouh_push_deliveries.next_attempt_at<=now()
 returning 1
 ) select exists(select 1 from claim);
$$;
revoke all on function public.waouh_claim_push(uuid,uuid) from public,anon,authenticated;
grant execute on function public.waouh_claim_push(uuid,uuid) to service_role;
-- Old timestamps may represent legacy reservations; preserve them without asserting receipt.
update public.waouh_notifications set push_completed_at=push_sent_at
 where push_completed_at is null and push_sent_at is not null;
create index if not exists waouh_notifications_push_evidence_pending_idx
 on public.waouh_notifications(sent_at) where push_completed_at is null and read_at is null;
alter function public.waouh_room_guest_actor() set search_path=pg_catalog,public;
