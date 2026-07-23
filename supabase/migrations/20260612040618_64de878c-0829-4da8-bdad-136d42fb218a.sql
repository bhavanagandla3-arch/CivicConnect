
-- Set search_path on functions missing it
ALTER FUNCTION public.tg_set_updated_at() SET search_path = public;
ALTER FUNCTION public.tg_vote_count() SET search_path = public;

-- Revoke broad execution on SECURITY DEFINER internal trigger functions
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.tg_log_status_change() FROM PUBLIC, anon, authenticated;
-- has_role is intentionally callable by authenticated users (used in RLS policies via SQL)
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, service_role;
