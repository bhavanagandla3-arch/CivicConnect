
CREATE POLICY "complaint_images_select" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'complaint-images');
CREATE POLICY "complaint_images_insert" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'complaint-images' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "complaint_images_delete_own" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'complaint-images' AND auth.uid()::text = (storage.foldername(name))[1]);
