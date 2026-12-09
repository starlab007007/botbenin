alter table public.waouh_mandate_reply_receipts add column if not exists qualified_at timestamptz;
grant update on public.waouh_mandate_reply_receipts to service_role;
create or replace function public.waouh_record_mandate_qualification(p_mandate uuid,p_journey uuid,p_approval uuid)
returns boolean language plpgsql security invoker set search_path=pg_catalog,public as $$
declare changed integer;
begin
 if not exists(select 1 from public.waouh_agent_approvals a where a.id=p_approval and a.status='approved'
 and a.context->>'operation'='opportunity_os.internal_mediated_contact'
 and a.context->>'journey_id'=p_journey::text and a.context->>'mandate_id'=p_mandate::text)
 then raise exception 'qualification_approval_required' using errcode='42501';end if;
 perform public.waouh_record_mandate_reply(p_mandate,p_journey,'approval:'||p_approval::text);
 update public.waouh_mandate_reply_receipts set qualified_at=now() where mandate_id=p_mandate and journey_id=p_journey and qualified_at is null;
 get diagnostics changed=row_count;
 if changed=1 then update public.waouh_avatar_mandates set qualified_count=qualified_count+1,updated_at=now() where id=p_mandate;end if;
 return changed=1;
end $$;
revoke all on function public.waouh_record_mandate_qualification(uuid,uuid,uuid) from public,anon,authenticated;
grant execute on function public.waouh_record_mandate_qualification(uuid,uuid,uuid) to service_role;
