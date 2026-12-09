-- Remaining unused legacy diagnostics and global repair operations are server-only.
do $$ declare f record; begin
 for f in select p.oid::regprocedure signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='public' and p.prosecdef and p.proname=any(array[
 'debug_bot_creation','fix_all_user_issues','system_health_check','test_bot_creation_fixed',
 'test_complete_bot_creation_flow','test_owner_access_complete','auto_reconcile_session_token']) loop
 execute format('revoke execute on function %s from public,anon,authenticated',f.signature);
 execute format('grant execute on function %s to service_role',f.signature);
 end loop;
end $$;
-- These arguments are auth user IDs, not public sharing capabilities.
do $$ declare f record; body text; argname text; begin
 for f in select p.* from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='public' and p.proname in ('get_or_create_bot_owner','get_owner_complete_stats') loop
 argname:=case when f.proname='get_or_create_bot_owner' then 'user_uuid' else 'p_owner_user_id' end;
 if position('owner_identity_access_denied' in f.prosrc)=0 then
 body:=regexp_replace(f.prosrc,'\mBEGIN\M',
 'BEGIN if not (coalesce(auth.jwt()->>''role'','''')=''service_role'' or public.is_admin(auth.uid()) or (auth.uid() is not null and auth.uid()='||argname||')) then raise exception ''owner_identity_access_denied'' using errcode=''42501''; end if;','i');
 execute replace(pg_get_functiondef(f.oid),f.prosrc,body);
 end if;
 end loop;
end $$;
-- Role details are used by the signed-in user's authorization UI only.
do $$ declare f record; body text; begin
 for f in select p.* from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='public' and p.proname='get_user_permissions' loop
 if position('permissions_access_guard' in f.prosrc)=0 then
 body:='select * from ('||regexp_replace(f.prosrc,';[[:space:]]*$','')||') permissions_access_guard where coalesce(auth.jwt()->>''role'','''')=''service_role'' or public.is_admin(auth.uid()) or (auth.uid() is not null and auth.uid()=user_uuid)';
 execute replace(pg_get_functiondef(f.oid),f.prosrc,body);
 end if;
 end loop;
end $$;
