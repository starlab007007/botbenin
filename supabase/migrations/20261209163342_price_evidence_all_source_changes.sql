-- Changes in intent, source attribution or future evidence fields must invalidate
-- a cached verdict too. Statement triggers keep one invalidation per statement.
do $$ declare target text; trigger_name text; begin
 for target,trigger_name in select * from (values
 ('waouh_articles','waouh_articles_price_evidence_changed'),
 ('waouh_unified_catalog','waouh_catalog_price_evidence_changed'),
 ('waouh_radar_signals','waouh_radar_price_evidence_changed'),
 ('waouh_data_records','waouh_data_price_evidence_changed')) as sources(table_name,name) loop
 execute format('create or replace trigger %I after insert or update or delete on public.%I for each statement execute function public.waouh_invalidate_price_evidence_cache()',trigger_name,target);
 end loop;
end $$;
