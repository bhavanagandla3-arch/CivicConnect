
REVOKE EXECUTE ON FUNCTION public.update_complaint_workflow(uuid, public.complaint_status, public.complaint_priority, uuid, uuid, timestamptz) FROM anon, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM anon, PUBLIC;
