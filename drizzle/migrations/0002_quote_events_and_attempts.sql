ALTER TABLE public.quote_resume_links ADD COLUMN failed_attempts integer NOT NULL DEFAULT 0;
ALTER TABLE public.quote_resume_links ADD COLUMN replaced_by uuid;
CREATE TABLE public.quote_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  event text NOT NULL,
  link_id uuid,
  detail text
);
GRANT ALL ON public.quote_events TO service_role;
ALTER TABLE public.quote_events ENABLE ROW LEVEL SECURITY;
CREATE INDEX quote_events_created_idx ON public.quote_events (created_at DESC);