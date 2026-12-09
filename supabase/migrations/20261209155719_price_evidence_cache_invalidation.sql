-- Cached price evidence cannot outlive an edit, withdrawal or moderation decision.
create or replace function public.waouh_invalidate_price_evidence_cache()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 delete from public.waouh_cache where cache_key like 'price_evidence_v4:%';
 return null;
end $$;
revoke execute on function public.waouh_invalidate_price_evidence_cache() from public,anon,authenticated;
grant execute on function public.waouh_invalidate_price_evidence_cache() to service_role;
create trigger waouh_articles_price_evidence_changed
 after insert or delete or update of price,currency,title,model,city,status,expires_at,last_verified_at,ai_attributes
 on public.waouh_articles for each statement execute function public.waouh_invalidate_price_evidence_cache();
create trigger waouh_catalog_price_evidence_changed
 after insert or delete or update of prix_min,prix_max,devise,titre,ville,is_active,verified,last_seen_at,expires_at,raw_payload
 on public.waouh_unified_catalog for each statement execute function public.waouh_invalidate_price_evidence_cache();
create trigger waouh_radar_price_evidence_changed
 after insert or delete or update of price,raw_text,city,status,captured_at,raw_payload,promoted_article_id
 on public.waouh_radar_signals for each statement execute function public.waouh_invalidate_price_evidence_cache();
create trigger waouh_data_price_evidence_changed
 after insert or delete or update of source_deleted,admin_state,admin_patch
 on public.waouh_data_records for each statement execute function public.waouh_invalidate_price_evidence_cache();
