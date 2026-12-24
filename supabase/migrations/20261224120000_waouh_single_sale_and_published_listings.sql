-- 1) Un article promis à un acheteur n'est plus vendable à un autre : accord -> réservé, vente close -> vendu,
--    accord annulé -> de nouveau en vente. Les articles avec une quantité connue restent en vente jusqu'à épuisement.
create or replace function public.waouh_room_article_reservation()
returns trigger language plpgsql security definer set search_path to 'public', 'pg_temp' as $function$
declare v_ref text; v_kind text; v_article uuid; v_status text; v_stock numeric; v_units numeric; v_taken numeric; v_sold numeric;
begin
  if new.owner_accepted_at is not distinct from old.owner_accepted_at
    and new.provider_accepted_at is not distinct from old.provider_accepted_at
    and new.status is not distinct from old.status then return new; end if;

  select source_ref, kind into v_ref, v_kind from waouh_convergence_components where id = new.component_id;
  if v_kind is distinct from 'product' or v_ref !~ '^(article|sale):[0-9a-f-]{36}(:|$)' then return new; end if;
  v_article := split_part(v_ref, ':', 2)::uuid;

  -- Le verrou sur l'article met les acceptations simultanées à la file.
  select status, case when jsonb_typeof(ai_attributes->'quantity') = 'number' then (ai_attributes->>'quantity')::numeric end
    into v_status, v_stock from waouh_articles where id = v_article for update;
  if not found then return new; end if;

  select coalesce(sum(case when v_stock is null then 1 else coalesce(nullif(a.terms->>'quantity', '')::numeric, 1) end), 0),
         coalesce(sum(case when v_stock is null then 1 else coalesce(nullif(a.terms->>'quantity', '')::numeric, 1) end) filter (where a.status = 'completed'), 0)
    into v_taken, v_sold
    from waouh_convergence_agreements a join waouh_convergence_components c on c.id = a.component_id
   where a.component_id <> new.component_id and a.status in ('accepted', 'completed') and c.kind = 'product'
     and c.source_ref ~ '^(article|sale):[0-9a-f-]{36}(:|$)' and split_part(c.source_ref, ':', 2) = v_article::text;
  v_units := case when v_stock is null then 1 else coalesce(nullif(new.terms->>'quantity', '')::numeric, 1) end;

  if (new.owner_accepted_at is not null and old.owner_accepted_at is null)
    or (new.provider_accepted_at is not null and old.provider_accepted_at is null) then
    if v_status = 'sold' or (v_taken > 0 and v_taken + v_units > coalesce(v_stock, 1))
      or (v_status = 'reserved' and exists (select 1 from waouh_deals d where d.article_id = v_article and d.status not in ('cancelled', 'completed'))) then
      raise exception 'article_reserved' using errcode = '22023';
    end if;
  end if;

  if new.status = 'accepted' and old.status is distinct from 'accepted' and v_taken + v_units >= coalesce(v_stock, 1) then
    update waouh_articles set status = 'reserved', updated_at = now() where id = v_article and status = 'active';
  elsif new.status = 'completed' and old.status is distinct from 'completed' and v_sold + v_units >= coalesce(v_stock, 1) then
    update waouh_articles set status = 'sold', updated_at = now() where id = v_article and status in ('active', 'reserved');
  elsif old.status = 'accepted' and new.status in ('rejected', 'proposed') and v_taken < coalesce(v_stock, 1) then
    update waouh_articles set status = 'active', updated_at = now() where id = v_article and status = 'reserved'
      and not exists (select 1 from waouh_deals d where d.article_id = v_article and d.status not in ('cancelled', 'completed'));
  end if;
  return new;
end $function$;
revoke all on function public.waouh_room_article_reservation() from public, anon, authenticated;

drop trigger if exists waouh_room_article_reservation on public.waouh_convergence_agreements;
create trigger waouh_room_article_reservation before update on public.waouh_convergence_agreements
  for each row execute function public.waouh_room_article_reservation();

-- 2) Une annonce créée avec « Publier » a le même niveau de contact que celle créée dans le chat (C2, réglage de la source « status »).
--    La vue classait ce canal en C0 : Bot ne pouvait jamais joindre ces vendeurs.
do $$
declare v_def text; v_new text;
begin
  v_def := pg_get_viewdef('public.waouh_signal_fabric'::regclass);
  if position('''flutter''::text, ''status''::text' in v_def) > 0 then return; end if;
  v_new := replace(v_def,
    '''whatsapp''::text, ''web''::text, ''mobile''::text, ''flutter''::text]',
    '''whatsapp''::text, ''web''::text, ''mobile''::text, ''flutter''::text, ''status''::text]');
  if v_new = v_def then raise exception 'waouh_signal_fabric : définition inattendue, niveau de contact non corrigé'; end if;
  execute 'create or replace view public.waouh_signal_fabric as ' || v_new;
end $$;
