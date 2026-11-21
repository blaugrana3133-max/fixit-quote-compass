CREATE TABLE public.quote_security_notifications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),created_at timestamptz NOT NULL DEFAULT now(),user_id uuid NOT NULL,alert_id uuid NOT NULL REFERENCES public.quote_security_alerts(id) ON DELETE CASCADE,kind text NOT NULL CHECK(kind IN ('assigned','overdue')), UNIQUE(user_id,alert_id,kind));
GRANT ALL ON public.quote_security_notifications TO service_role;
ALTER TABLE public.quote_security_notifications ENABLE ROW LEVEL SECURITY;
CREATE INDEX ON public.quote_security_notifications(alert_id);
CREATE FUNCTION public.quote_notification_trigger() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF NEW.assignee IS NOT NULL AND NEW.status!='resolved' THEN INSERT INTO public.quote_security_notifications(user_id,alert_id,kind) VALUES(NEW.assignee,NEW.id,'assigned') ON CONFLICT DO NOTHING; END IF; RETURN NEW;
END $$;
CREATE TRIGGER quote_notification_trigger AFTER INSERT OR UPDATE OF assignee ON public.quote_security_alerts FOR EACH ROW EXECUTE FUNCTION public.quote_notification_trigger();
CREATE FUNCTION public.quote_security_reminders() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
INSERT INTO public.quote_security_notifications(user_id,alert_id,kind)
SELECT assignee,id,'overdue' FROM public.quote_security_alerts WHERE assignee IS NOT NULL AND status!='resolved' AND created_at>now()-interval '90 days' AND created_at<now()-make_interval(hours=>coalesce((SELECT reminder_hours FROM public.quote_security_settings WHERE id=1),24)) ON CONFLICT DO NOTHING;
DELETE FROM public.quote_security_notifications WHERE created_at<=now()-interval '90 days'; END $$;
REVOKE ALL ON FUNCTION public.quote_notification_trigger(),public.quote_security_reminders() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.quote_security_reminders() TO service_role;
CREATE FUNCTION public.quote_admin_notifications(p_user uuid) RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$ SELECT coalesce(jsonb_agg(jsonb_build_object('at',n.created_at,'event',n.kind,'id',n.alert_id)),'[]'::jsonb) FROM public.quote_security_notifications n JOIN public.quote_security_alerts a ON a.id=n.alert_id WHERE n.user_id=p_user AND a.assignee=p_user AND a.status!='resolved' AND n.created_at>now()-interval '90 days' AND a.created_at>now()-interval '90 days' $$;
REVOKE ALL ON FUNCTION public.quote_admin_notifications(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.quote_admin_notifications(uuid) TO service_role;