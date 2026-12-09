create table if not exists public.waouh_mandate_reply_receipts (
 mandate_id uuid not null references public.waouh_avatar_mandates(id) on delete cascade,
 journey_id uuid not null references public.waouh_opportunity_journeys(id) on delete cascade,
 first_inbound_ref text not null check(length(first_inbound_ref) between 1 and 200),
 received_at timestamptz not null default now(),
 primary key(mandate_id,journey_id)
);
alter table public.waouh_mandate_reply_receipts enable row level security;
revoke all on public.waouh_mandate_reply_receipts from public,anon,authenticated;
grant select,insert on public.waouh_mandate_reply_receipts to service_role;
create or replace function public.waouh_record_mandate_reply(p_mandate uuid,p_journey uuid,p_inbound_ref text)
returns boolean language plpgsql security invoker set search_path=pg_catalog,public as $$
declare inserted integer;
begin
 -- Serialize by mandate before updating its counter; never trust a caller-supplied owner.
 perform 1 from public.waouh_avatar_mandates m join public.waouh_opportunity_journeys j
 on j.mandate_id=m.id and j.owner_id=m.owner_id where m.id=p_mandate and j.id=p_journey for update of m;
 if not found then raise exception 'mandate_journey_mismatch' using errcode='42501'; end if;
 insert into public.waouh_mandate_reply_receipts(mandate_id,journey_id,first_inbound_ref)
 values(p_mandate,p_journey,p_inbound_ref) on conflict do nothing;
 get diagnostics inserted=row_count;
 if inserted=1 then update public.waouh_avatar_mandates set replied_count=replied_count+1,updated_at=now() where id=p_mandate;end if;
 return inserted=1;
end $$;
revoke all on function public.waouh_record_mandate_reply(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.waouh_record_mandate_reply(uuid,uuid,text) to service_role;
create index if not exists waouh_evidence_mandate_recorded_idx on public.waouh_journey_evidence_events(mandate_id,recorded_at) where mandate_id is not null;
