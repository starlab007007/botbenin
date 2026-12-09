set lock_timeout='2s';
-- Only three exact duplicates checked against pg_index; unique/constraint indexes retained.
drop index if exists public.idx_anonymous_sessions_bot_final;
drop index if exists public.idx_anonymous_visitor_sessions_bot_id;
drop index if exists public.idx_anonymous_sessions_token_final;
