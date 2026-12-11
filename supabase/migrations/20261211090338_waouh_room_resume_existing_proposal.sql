-- Quand Bot reprend un échange, le message reprend la proposition déjà enregistrée.
-- Préserver les droits, le traitement des contre-offres et la planification existants.
do $migration$
declare definition text;
declare old_line constant text := $old$ msg=case when is_sale and price is not null then 'Je représente le vendeur. Son prix est de '||price||' FCFA. Souhaitez-vous discuter de la remise ?'$old$;
declare new_line constant text := $new$ msg=case when a.id is not null and a.status='proposed' and nullif(a.terms->>'amount','') is not null then
   'Je reprends le suivi de la proposition de '||(a.terms->>'amount')||' FCFA enregistrée dans cet échange. Ouvrez les conditions pour y répondre.'
 when is_sale and price is not null then 'Je représente le vendeur. Son prix est de '||price||' FCFA. Souhaitez-vous discuter de la remise ?'$new$;
begin
  select pg_get_functiondef('public.waouh_room_tick(integer,uuid)'::regprocedure) into strict definition;
  if strpos(definition,new_line)>0 then return; end if;
  if (length(definition)-length(replace(definition,old_line,'')))/length(old_line)<>1 then
    raise exception 'Definition du premier message Bot différente de la version revue';
  end if;
  execute replace(definition,old_line,new_line);
end
$migration$;
