CREATE TABLE public.repair_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  user_id uuid,
  status text NOT NULL DEFAULT 'nouvelle',
  category text NOT NULL,
  brand text NOT NULL,
  model text NOT NULL,
  issue text NOT NULL,
  description text NOT NULL,
  photo_paths text[] NOT NULL DEFAULT '{}',
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  city text NOT NULL,
  postal_code text NOT NULL
);
GRANT SELECT ON public.repair_requests TO authenticated;
GRANT ALL ON public.repair_requests TO service_role;
ALTER TABLE public.repair_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read own requests" ON public.repair_requests
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Anyone can upload request photos" ON storage.objects
  FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'repair-photos' AND (storage.foldername(name))[1] = 'requests');