-- 1) Durée unique : une recherche confiée à Bot vit 7 jours et repasse toutes les heures.
create or replace function public.waouh_avatar_bridge_missions(p_limit integer default 20)
returns integer language plpgsql security invoker set search_path=public as $$
declare m record; mid uuid; n integer:=0; budget numeric; continuous boolean;
begin
 for m in select a.* from waouh_agent_missions a
 where a.status='active' and not exists(select 1 from waouh_avatar_mandates b where b.metadata->>'legacy_mission_id'=a.id::text)
 order by a.created_at limit least(greatest(p_limit,1),100) for update skip locked
 loop
   budget:=case when coalesce(m.constraints->>'budget_max_amount',m.constraints->>'budget_max','') ~ '^\d+(\.\d+)?$'
     then coalesce(m.constraints->>'budget_max_amount',m.constraints->>'budget_max')::numeric else null end;
   continuous:=exists(select 1 from waouh_agent_steps s where s.mission_id=m.id and s.tool_name='continuous_watch');
   insert into waouh_avatar_mandates(owner_id,mode,autonomy_mode,goal,normalized_query,city,budget_max,max_contacts,max_followups,
    allow_waouh,allow_whatsapp,allow_public_business,require_approval_for_c1,status,expires_at,metadata)
   values(m.owner_id,'buy','assisted',m.goal,m.goal,m.constraints->>'city',budget,3,0,true,false,false,true,'active',now()+interval '168 hours',
    jsonb_build_object('legacy_mission_id',m.id,'external_refresh_enabled',false,'completion_goal',case when continuous then 'transaction' else 'recommendations' end,
     'migrated_permissions','search_only','followup_hours',8,'max_negotiation_rounds',0)) returning id into mid;
   insert into waouh_persistent_intents(owner_id,mandate_id,mode,query_text,city,budget_max,status,next_scan_at,expires_at,scan_interval_minutes,metadata)
   values(m.owner_id,mid,'find_sellers',m.goal,m.constraints->>'city',budget,'active',now(),now()+interval '168 hours',60,
     jsonb_build_object('legacy_mission_id',m.id,'external_refresh_enabled',false));
   update waouh_agent_missions set preferences=preferences||jsonb_build_object('avatar_mandate_id',mid),last_error=null where id=m.id;
   n:=n+1;
 end loop;
 return n;
end $$;
revoke all on function public.waouh_avatar_bridge_missions(integer) from public,anon,authenticated;
grant execute on function public.waouh_avatar_bridge_missions(integer) to service_role;

-- 2) Le traitement SMS/RCS appelait la fonction de test, qui refuse l'appel chaque minute.
--    Il vise désormais sa propre fonction. Le canal reste désactivé dans ses réglages.
do $$
declare s record;
begin
  select id, decrypted_secret into s from vault.decrypted_secrets where name = 'waouh_tel_dispatch_url' limit 1;
  if found and s.decrypted_secret ~ '/functions/v1/waouh-e2e-test$' then
    perform vault.update_secret(s.id, regexp_replace(s.decrypted_secret, '/waouh-e2e-test$', '/waouh-tel-dispatch'));
  end if;
end $$;
