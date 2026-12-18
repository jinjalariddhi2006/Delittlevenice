-- Revoke unnecessary EXECUTE grants on trigger helper functions
REVOKE ALL ON FUNCTION public.sync_admin_user_id_from_admin_insert() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.link_allowlisted_admin_on_auth_change() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
