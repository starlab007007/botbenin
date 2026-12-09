-- Legacy session mutation RPCs are not called by the shipped Web/Edge clients.
-- Preserve execution inside trusted SECURITY DEFINER callers; close direct API access.
do $$ declare f record; begin
 for f in select p.oid::regprocedure signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='public' and p.prosecdef and p.proname=any(array[
 'reconcile_bot_user_session_token','reconcile_session_final','save_message_final','create_bot_user_if_not_exists']) loop
 execute format('revoke execute on function %s from public,anon,authenticated',f.signature);
 execute format('grant execute on function %s to service_role',f.signature);
 end loop;
end $$;
