-- The retained indexes have identical definitions, independent of index name.
-- Refuse drift and keep exclusive lock attempts short in production.
set local lock_timeout = '750ms';
do $$
declare pair record;
declare redundant regclass;
declare retained regclass;
begin
 for pair in select * from (values
  ('idx_bot_users_bot_final','idx_bot_users_bot_corrected'),
  ('idx_bot_users_bot_id','idx_bot_users_bot_corrected'),
  ('idx_bot_users_session_corrected','idx_bot_users_session_id'),
  ('idx_bot_users_session_final','idx_bot_users_session_id'),
  ('idx_chat_messages_bot_session','idx_chat_messages_bot_user_timestamp'),
  ('idx_visual_creations_user_id','idx_visual_creations_user')
 ) as indexes(redundant_name,retained_name)
 loop
  redundant := to_regclass(format('public.%I',pair.redundant_name));
  retained := to_regclass(format('public.%I',pair.retained_name));
  if redundant is null then continue; end if;
  if not exists (
   select 1 from pg_index d join pg_index k on k.indrelid=d.indrelid
   where d.indexrelid=redundant and k.indexrelid=retained
    and d.indisvalid and d.indisready and k.indisvalid and k.indisready
    and not d.indisunique and not d.indisclustered and not d.indisreplident
    and regexp_replace(pg_get_indexdef(d.indexrelid),'^CREATE INDEX [^ ]+ ','')
        = regexp_replace(pg_get_indexdef(k.indexrelid),'^CREATE INDEX [^ ]+ ','')
    and not exists (select 1 from pg_constraint where conindid=d.indexrelid)
    and not exists (select 1 from pg_depend where refclassid='pg_class'::regclass and refobjid=d.indexrelid)
  ) then raise exception 'No equivalent independent index for %', redundant; end if;
  execute format('drop index %s restrict',redundant);
 end loop;
end $$;
