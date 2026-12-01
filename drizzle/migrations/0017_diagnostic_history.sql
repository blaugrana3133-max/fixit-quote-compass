CREATE TABLE public.repair_diagnostics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  intervention_id uuid NOT NULL REFERENCES public.repair_interventions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  description text NOT NULL,
  photo_count integer NOT NULL DEFAULT 0,
  result jsonb NOT NULL,
  review jsonb NOT NULL DEFAULT '{}'::jsonb,
  reviewed_at timestamptz
);
CREATE INDEX repair_diagnostics_intervention_idx ON public.repair_diagnostics(intervention_id, created_at DESC);
GRANT SELECT ON public.repair_diagnostics TO authenticated;
GRANT ALL ON public.repair_diagnostics TO service_role;
ALTER TABLE public.repair_diagnostics ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_diagnostics_select ON public.repair_diagnostics FOR SELECT TO authenticated USING (user_id = auth.uid());