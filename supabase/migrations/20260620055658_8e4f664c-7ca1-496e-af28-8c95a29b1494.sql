
-- 1. Column-level UPDATE on complaints: owner can only modify content fields
REVOKE UPDATE ON public.complaints FROM authenticated;
GRANT UPDATE (title, description, location_text, latitude, longitude, image_urls, category_id)
  ON public.complaints TO authenticated;
-- service_role and the SECURITY DEFINER update_complaint_workflow function still handle workflow columns.

-- 2. Storage UPDATE policy for complaint-images bucket (owner-only)
CREATE POLICY "complaint_images_update_own"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'complaint-images'
  AND (auth.uid())::text = (storage.foldername(name))[1]
)
WITH CHECK (
  bucket_id = 'complaint-images'
  AND (auth.uid())::text = (storage.foldername(name))[1]
);
