with candidates as (
 select id,delivery_status,payload,channel from public.waouh_notifications
 where (delivery_status is null or (delivery_status='queued' and delivered_at is null and sent_at < now()-interval '7 days'))
 and coalesce(jsonb_typeof(payload),'object') in ('object','null')
), changed as (
 update public.waouh_notifications n set
 delivery_status=case when c.delivery_status is null then 'unknown' else 'needs_review' end,
 payload=coalesce(c.payload,'{}'::jsonb)||jsonb_build_object('audit_reconciliation_20261209',jsonb_build_object('previous_status',c.delivery_status,'previous_channel',c.channel,'recorded_at',now(),'reason',case when c.delivery_status is null then 'legacy_delivery_unproven' else 'stale_queue_no_automatic_replay' end))
 from candidates c where n.id=c.id
 returning n.delivery_status
) select delivery_status,count(*) changed from changed group by 1;
