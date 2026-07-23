
-- 1. Restrict profiles SELECT to own row
DROP POLICY IF EXISTS profiles_select_all_auth ON public.profiles;
CREATE POLICY profiles_select_own ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);

-- 2. Restrict feedback SELECT to owner or staff
DROP POLICY IF EXISTS fb_read_all_auth ON public.feedback;
CREATE POLICY fb_read_own_or_staff ON public.feedback FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'officer'));

-- 3. Split complaints UPDATE: owners can only edit safe fields; staff can edit all
DROP POLICY IF EXISTS complaints_update_own_or_staff ON public.complaints;
CREATE POLICY complaints_update_staff ON public.complaints FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'officer'))
  WITH CHECK (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'officer'));
CREATE POLICY complaints_update_own_safe ON public.complaints FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
-- Restrict which columns owners may update via column-level privileges
REVOKE UPDATE ON public.complaints FROM authenticated;
GRANT UPDATE (title, description, location_text, latitude, longitude, image_urls, category_id) ON public.complaints TO authenticated;
-- Staff need broader update; grant full update to a staff path via SECURITY DEFINER not needed since admins use service_role or future server fn.
-- Keep staff workflow via a SECURITY DEFINER RPC:
CREATE OR REPLACE FUNCTION public.update_complaint_workflow(
  _id uuid,
  _status public.complaint_status DEFAULT NULL,
  _priority public.complaint_priority DEFAULT NULL,
  _assigned_to uuid DEFAULT NULL,
  _department_id uuid DEFAULT NULL,
  _resolved_at timestamptz DEFAULT NULL
) RETURNS public.complaints
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r public.complaints;
BEGIN
  IF NOT (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'officer')) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
  UPDATE public.complaints SET
    status = COALESCE(_status, status),
    priority = COALESCE(_priority, priority),
    assigned_to = COALESCE(_assigned_to, assigned_to),
    department_id = COALESCE(_department_id, department_id),
    resolved_at = COALESCE(_resolved_at, resolved_at)
  WHERE id = _id
  RETURNING * INTO r;
  RETURN r;
END $$;
REVOKE EXECUTE ON FUNCTION public.update_complaint_workflow(uuid, public.complaint_status, public.complaint_priority, uuid, uuid, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_complaint_workflow(uuid, public.complaint_status, public.complaint_priority, uuid, uuid, timestamptz) TO authenticated;

-- 4. Storage: restrict SELECT on complaint-images to owner folder
DROP POLICY IF EXISTS complaint_images_select ON storage.objects;
CREATE POLICY complaint_images_select_own ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'complaint-images' AND (auth.uid())::text = (storage.foldername(name))[1]);

-- 5. user_roles: explicit admin-only write policies (defense in depth)
CREATE POLICY user_roles_admin_insert ON public.user_roles FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY user_roles_admin_update ON public.user_roles FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY user_roles_admin_delete ON public.user_roles FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(),'admin'));
