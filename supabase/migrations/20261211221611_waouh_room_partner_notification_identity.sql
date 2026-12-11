-- Repair notification identity for an authenticated partner with no prior chat profile.
DO $partner_identity$
declare d text=pg_get_functiondef('public.waouh_business_command(uuid,text,jsonb)'::regprocedure);
 anchor text=$anchor$if target_auth is null or target_auth=p_actor then return public.waouh_business_bundle(p_actor,m.id)||jsonb_build_object('needs_invite',true);end if;$anchor$;
begin
 if position(anchor in d)=0 then raise exception 'waouh_business_command contact anchor missing';end if;
 execute replace(d,anchor,$repl$if target_auth is null or target_auth=p_actor or not exists(select 1 from auth.users where id=target_auth) then return public.waouh_business_bundle(p_actor,m.id)||jsonb_build_object('needs_invite',true);end if;
  -- A registered catalogue partner may not have entered WAOUH chat yet.
  -- Use only the server-resolved auth identity; no fabricated phone, name or consent.
  if target_user is null then
   perform pg_advisory_xact_lock(hashtextextended(target_auth::text,913));
   select id into target_user from public.waouh_users where auth_user_id=target_auth order by id limit 1;
   if target_user is null then
    insert into public.waouh_users(id,auth_user_id,channel) values(gen_random_uuid(),target_auth,'web') returning id into target_user;
   end if;
  end if;$repl$);
end
$partner_identity$;
