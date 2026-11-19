CREATE TABLE public.quote_resume_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash text NOT NULL UNIQUE,
  draft jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  used_at timestamptz
);
GRANT ALL ON public.quote_resume_links TO service_role;
ALTER TABLE public.quote_resume_links ENABLE ROW LEVEL SECURITY;
CREATE INDEX quote_resume_links_expires_idx ON public.quote_resume_links (expires_at);