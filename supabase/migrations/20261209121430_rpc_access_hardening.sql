-- Restrict legacy operational tools. Triggers/internal definer calls keep working.
do $$ declare f record; begin
 for f in select p.oid::regprocedure signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='public' and p.prosecdef and p.proname=any(array[
 'auto_fix_session_issues','cleanup_and_consolidate_chat_data','cleanup_orphaned_bot_data','cleanup_orphaned_sessions',
 'diagnose_all_session_ambiguities','diagnose_bot_session_issues','diagnose_session_issues','diagnose_session_token_ambiguities','diagnose_session_token_issues',
 'fix_session_inconsistencies','repair_all_session_inconsistencies','repair_system_final','test_absolute_session_resolution','test_bot_creation_fix',
 'test_final_session_resolution','test_session_token_resolution','test_system_final','validate_owner_complete_access','get_final_bot_policies','match_agent_chunks'])
 loop
 execute format('revoke execute on function %s from public,anon,authenticated',f.signature);
 execute format('grant execute on function %s to service_role',f.signature);
 end loop;
end $$;
-- Keep public widget sessions usable, but never allow an arbitrary bot/user ID to expose history.
do $$ declare f record; body text; guard text; begin
 for f in select p.*,p.oid::regprocedure signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='public' and p.proname in ('get_chat_history_final','get_unified_chat_history') loop
 guard := $guard$
  if not (coalesce(auth.jwt()->>'role','')='service_role' or public.is_admin(auth.uid()) or exists(
   select 1 from public.bots b join public.bot_owners o on o.id=b.owner_id where b.id=p_bot_id and o.user_id=auth.uid())) then
   if p_session_token is null or length(p_session_token)<24 or not exists(
    select 1 from public.anonymous_visitor_sessions s where s.bot_id=p_bot_id and s.session_token=p_session_token
    and s.is_active and s.started_at>now()-interval '24 hours'
   ) then raise exception 'history_access_denied' using errcode='42501'; end if;
   p_bot_user_id := null;
  end if;
  p_limit := greatest(1,least(coalesce(p_limit,100),500));
$guard$;
 if position('history_access_denied' in f.prosrc)=0 then
 body:=regexp_replace(f.prosrc,'\mBEGIN\M','BEGIN '||guard,'i');
 execute replace(pg_get_functiondef(f.oid),f.prosrc,body);
 end if;
 end loop;
end $$;
-- SQL functions need an outer guard: filtering only aggregate inputs would still leak subqueries.
do $$ declare f record; predicate text; body text; begin
 for f in select p.* from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public'
 and p.proname in ('get_admin_dashboard_stats','get_bot_detailed_history','get_owner_dashboard_stats') loop
 predicate := case when f.proname='get_admin_dashboard_stats' then 'false' else
 'exists(select 1 from public.bot_owners o where o.id=owner_uuid and o.user_id=auth.uid())' end;
 if position('audit_access_guard' in f.prosrc)=0 then
 body := 'select * from ('||regexp_replace(case when f.proname='get_admin_dashboard_stats' then replace(replace(f.prosrc,'public.users u','auth.users u'),'u.last_activity','u.last_sign_in_at') else f.prosrc end,';[[:space:]]*$','')||') audit_access_guard where coalesce(auth.jwt()->>''role'','''')=''service_role'' or public.is_admin(auth.uid()) or '||predicate;
 execute replace(pg_get_functiondef(f.oid),f.prosrc,body);
 end if;
 end loop;
end $$;
do $$ declare f record; body text; begin
 for f in select p.* from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public'
 and p.proname in ('mark_all_notifications_read','create_notification','log_user_activity','increment_ia_creator_usage') loop
 if position('actor_access_denied' in f.prosrc)=0 then
 body:=regexp_replace(f.prosrc,'\mBEGIN\M', $guard$BEGIN
 if not (coalesce(auth.jwt()->>'role','')='service_role' or public.is_admin(auth.uid()) or (auth.uid() is not null and auth.uid()=p_user_id)) then
 raise exception 'actor_access_denied' using errcode='42501'; end if;
 $guard$,'i');
 execute replace(pg_get_functiondef(f.oid),f.prosrc,body);
 end if;
 end loop;
end $$;
-- A public bot preview is never a credential export.
do $$ declare f record; begin
 for f in select p.* from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and proname='check_bot_public_access' loop
 execute replace(pg_get_functiondef(f.oid),f.prosrc,replace(f.prosrc,'to_jsonb(b.*) as bot_data', 'to_jsonb(b.*) - ARRAY[''api_key'',''configuration'',''webhook_url''] as bot_data'));
 end loop;
end $$;
