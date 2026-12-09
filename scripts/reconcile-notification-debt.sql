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

-- Second pass: app record existence is not proof of delivery or reading.
with changed as (
 update public.waouh_notifications n set
 delivery_status=case when channel in ('waouh_app','app') then 'recorded' else 'expired' end,
 payload=jsonb_set(payload,'{audit_reconciliation_20261209}',
 (payload->'audit_reconciliation_20261209')||jsonb_build_object('classification_at',now(),'classification',case when channel in ('waouh_app','app') then 'app_record_exists_delivery_not_asserted' else 'external_notification_window_expired_no_replay' end))
 where payload ? 'audit_reconciliation_20261209'
 and ((delivery_status in ('needs_review','unknown') and channel in ('waouh_app','app'))
 or (delivery_status='needs_review' and sent_at<now()-interval '7 days'))
 returning delivery_status
) select delivery_status,count(*) total from changed group by 1;
