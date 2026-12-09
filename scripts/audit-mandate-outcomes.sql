-- Read-only: distinguish stored counters, evidence and missing correlation.
-- Counts are historical and may include test data; never label these as real conversion rates.
with proof as (
 select mandate_id,count(*) events,count(distinct thread_id) threads,
 count(*) filter(where event_type='agreement_reached') agreement_events,
 count(*) filter(where event_type='delivery_completed') delivery_events
 from public.waouh_journey_evidence_events where mandate_id is not null group by mandate_id
)
select m.mode,m.status,count(*) mandates,sum(m.contacted_count) stored_contacts,
 sum(m.replied_count) stored_replies,sum(m.qualified_count) stored_qualified,
 count(*) filter(where p.events>0) with_linked_evidence,
 count(*) filter(where p.agreement_events>0) with_agreement_event,
 count(*) filter(where m.status='completed' and coalesce(p.agreement_events,0)=0) completed_without_agreement_event,
 max(m.last_run_at) last_run
from public.waouh_avatar_mandates m left join proof p on p.mandate_id=m.id
 group by m.mode,m.status order by m.mode,m.status;
-- These events cannot establish a mandate outcome until correlated with a mandate.
select event_type,count(*) uncorrelated_events from public.waouh_journey_evidence_events
 where mandate_id is null group by event_type order by event_type;
