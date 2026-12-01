CREATE TABLE public.repairer_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  intervention_id uuid NOT NULL REFERENCES public.repair_interventions(id) ON DELETE CASCADE,
  quote_id uuid REFERENCES public.repair_quotes(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('new_intervention','quote_accepted','quote_declined','intervention_reminder')),
  dedupe_key text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz
);
GRANT SELECT ON public.repairer_notifications TO authenticated;
GRANT UPDATE (read_at) ON public.repairer_notifications TO authenticated;
GRANT ALL ON public.repairer_notifications TO service_role;
ALTER TABLE public.repairer_notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_notifications_select ON public.repairer_notifications FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY own_notifications_read ON public.repairer_notifications FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE FUNCTION public.notify_repairer_intervention() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE recipient uuid; enabled boolean;
BEGIN
  SELECT p.user_id INTO recipient FROM public.repairer_profiles p WHERE p.id=NEW.repairer_id AND p.verified;
  IF recipient IS NULL THEN RETURN NEW; END IF;
  SELECT coalesce((SELECT n.new_intervention FROM public.repairer_notification_preferences n WHERE n.user_id=recipient),true) INTO enabled;
  IF enabled THEN
    INSERT INTO public.repairer_notifications(user_id,intervention_id,type,dedupe_key)
    VALUES(recipient,NEW.id,'new_intervention','intervention:'||NEW.id) ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER repairer_intervention_notification AFTER INSERT ON public.repair_interventions FOR EACH ROW EXECUTE FUNCTION public.notify_repairer_intervention();

CREATE FUNCTION public.notify_repairer_quote_response() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE recipient uuid; enabled boolean;
BEGIN
  IF NEW.status NOT IN ('accepted','declined') OR OLD.status=NEW.status THEN RETURN NEW; END IF;
  SELECT p.user_id INTO recipient FROM public.repair_interventions i JOIN public.repairer_profiles p ON p.id=i.repairer_id WHERE i.id=NEW.intervention_id AND p.verified;
  IF recipient IS NULL THEN RETURN NEW; END IF;
  SELECT coalesce((SELECT n.quote_response FROM public.repairer_notification_preferences n WHERE n.user_id=recipient),true) INTO enabled;
  IF enabled THEN
    INSERT INTO public.repairer_notifications(user_id,intervention_id,quote_id,type,dedupe_key)
    VALUES(recipient,NEW.intervention_id,NEW.id,'quote_'||NEW.status,'quote:'||NEW.id||':'||NEW.status) ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER repairer_quote_response_notification AFTER UPDATE OF status ON public.repair_quotes FOR EACH ROW EXECUTE FUNCTION public.notify_repairer_quote_response();

CREATE FUNCTION public.create_intervention_reminders() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
  INSERT INTO public.repairer_notifications(user_id,intervention_id,type,dedupe_key)
  SELECT p.user_id,i.id,'intervention_reminder','reminder:'||i.id||':'||to_char(current_date,'YYYY-MM-DD')
  FROM public.repair_interventions i
  JOIN public.repairer_profiles p ON p.id=i.repairer_id AND p.verified
  LEFT JOIN public.repairer_notification_preferences n ON n.user_id=p.user_id
  WHERE i.status IN ('assigned','accepted') AND i.created_at<now()-interval '24 hours' AND coalesce(n.intervention_reminder,true)
  ON CONFLICT DO NOTHING;
END $$;
REVOKE ALL ON FUNCTION public.notify_repairer_intervention(),public.notify_repairer_quote_response(),public.create_intervention_reminders() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.create_intervention_reminders() TO service_role;
SELECT cron.schedule('repairer-intervention-reminders-hourly','15 * * * *',$$SELECT public.create_intervention_reminders()$$);
