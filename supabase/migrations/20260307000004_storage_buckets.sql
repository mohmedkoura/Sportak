-- ========================================================
-- SPORTAK SUPABASE MIGRATION 20260307000004: STORAGE BUCKETS
-- Description: Buckets & RLS policies for storage objects
-- ========================================================

-- Insert Buckets if they don't exist
INSERT INTO storage.buckets (id, name, public)
VALUES
    ('payment-receipts', 'payment-receipts', false),
    ('certificates', 'certificates', true),
    ('captain-results', 'captain-results', true),
    ('avatars', 'avatars', true),
    ('report-images', 'report-images', false)
ON CONFLICT (id) DO NOTHING;

-- --------------------------------------------------------
-- STORAGE RLS POLICIES
-- --------------------------------------------------------

-- 1. Avatars Policies
CREATE POLICY "Avatars public select"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'avatars');

CREATE POLICY "Avatars insert for owner"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Avatars update/delete for owner"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

-- 2. Certificates Policies
CREATE POLICY "Certificates public select"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'certificates');

CREATE POLICY "Certificates insert for captain"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'certificates' AND (storage.foldername(name))[1] = auth.uid()::text);

-- 3. Captain Results Policies
CREATE POLICY "Captain results public select"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'captain-results');

CREATE POLICY "Captain results insert for captain"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'captain-results' AND (storage.foldername(name))[1] = auth.uid()::text);

-- 4. Payment Receipts Policies
CREATE POLICY "Payment receipts read for owner or captain"
ON storage.objects FOR SELECT
TO authenticated
USING (
    bucket_id = 'payment-receipts' AND
    ((storage.foldername(name))[1] = auth.uid()::text OR EXISTS (
        SELECT 1 FROM public.payments p
        WHERE p.receipt_url LIKE '%' || name AND p.captain_id = auth.uid()
    ))
);

CREATE POLICY "Payment receipts insert for trainee"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'payment-receipts' AND (storage.foldername(name))[1] = auth.uid()::text);

-- 5. Report Images Policies
CREATE POLICY "Report images manage owner"
ON storage.objects FOR ALL
TO authenticated
USING (bucket_id = 'report-images' AND (storage.foldername(name))[1] = auth.uid()::text)
WITH CHECK (bucket_id = 'report-images' AND (storage.foldername(name))[1] = auth.uid()::text);
