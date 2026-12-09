-- A quota check reads and may initialize usage: enforce the caller before either.
do $$ declare f record; body text; begin
 for f in select p.* from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='public' and p.proname='check_ia_creator_limit' loop
 if position('actor_access_denied' in f.prosrc)=0 then
 body:=regexp_replace(f.prosrc,'\mBEGIN\M',$guard$BEGIN
 if not (coalesce(auth.jwt()->>'role','')='service_role' or public.is_admin(auth.uid()) or (auth.uid() is not null and auth.uid()=p_user_id)) then
 raise exception 'actor_access_denied' using errcode='42501'; end if;
 $guard$,'i');
 execute replace(pg_get_functiondef(f.oid),f.prosrc,body);
 end if;
 end loop;
end $$;

create or replace function public.create_shortened_link(p_bot_id uuid,p_owner_id uuid)
returns text language plpgsql security definer set search_path=public as $$
declare v_code text; v_attempt integer; v_base constant text:='https://bot.bj';
begin
 if not exists(select 1 from public.bots b join public.bot_owners o on o.id=b.owner_id
  where b.id=p_bot_id and b.owner_id=p_owner_id and
  (coalesce(auth.jwt()->>'role','')='service_role' or public.is_admin(auth.uid()) or o.user_id=auth.uid())) then
  raise exception 'short_link_owner_access_denied' using errcode='42501';
 end if;
 -- Serialize creation for the same bot; aliases are public only after ownership is checked.
 perform pg_advisory_xact_lock(hashtextextended(p_bot_id::text,0));
 select sl.short_code into v_code from public.shortened_links sl
 where sl.bot_id=p_bot_id and sl.is_active=true limit 1;
 if v_code is not null then return v_base||'/s/'||v_code; end if;
 for v_attempt in 1..20 loop
  v_code:=public.generate_short_code();
  if not exists(select 1 from public.shortened_links sl where sl.short_code=v_code) then
   begin
    insert into public.shortened_links(bot_id,owner_id,short_code,original_url)
    values(p_bot_id,p_owner_id,v_code,v_base||'/chat?bot='||p_bot_id);
    return v_base||'/s/'||v_code;
   exception when unique_violation then
    -- Another bot may have chosen this code; retry within a bounded window.
   end;
  end if;
 end loop;
 raise exception 'short_link_code_generation_exhausted';
end $$;
revoke execute on function public.create_shortened_link(uuid,uuid) from public,anon;
grant execute on function public.create_shortened_link(uuid,uuid) to authenticated,service_role;
