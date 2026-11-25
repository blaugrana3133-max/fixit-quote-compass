CREATE TABLE public.repairer_notification_preferences (
  user_id uuid PRIMARY KEY,
  new_intervention boolean NOT NULL DEFAULT true,
  quote_response boolean NOT NULL DEFAULT true,
  intervention_reminder boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.repairer_notification_preferences TO authenticated;
GRANT ALL ON public.repairer_notification_preferences TO service_role;
ALTER TABLE public.repairer_notification_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_prefs_select ON public.repairer_notification_preferences FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY own_prefs_insert ON public.repairer_notification_preferences FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.repairer_profiles p WHERE p.user_id = auth.uid()));
CREATE POLICY own_prefs_update ON public.repairer_notification_preferences FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());