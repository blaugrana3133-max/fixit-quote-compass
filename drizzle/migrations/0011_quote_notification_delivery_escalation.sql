ALTER TABLE public.quote_security_notifications ADD COLUMN delivery_status text NOT NULL DEFAULT 'pending' CHECK (delivery_status IN ('pending','sent','failed')), ADD COLUMN attempts integer NOT NULL DEFAULT 0, ADD COLUMN last_attempt_at timestamptz;
ALTER TABLE public.quote_security_notifications DROP CONSTRAINT IF EXISTS quote_security_notifications_kind_check;
ALTER TABLE public.quote_security_notifications ADD CONSTRAINT quote_security_notifications_kind_check CHECK (kind IN ('assigned','overdue','escalated'));
ALTER TABLE public.quote_security_settings ADD COLUMN backup_admin uuid;
CREATE OR REPLACE FUNCTION public.quote_deliver_notifications(p_only uuid DEFAULT NULL) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE n integer; BEGIN
UPDATE public.quote_security_notifications s SET attempts=attempts+1,last_attempt_at=now(),
 delivery_status=CASE WHEN EXISTS(SELECT 1 FROM public.user_roles r WHERE r.user_id=s.user_id AND r.role IN ('admin','security_operator')) THEN 'sent' ELSE 'failed' END
WHERE delivery_status!='sent' AND attempts<3 AND (p_only IS NULL OR id=p_only);
GET DIAGNOSTICS n=ROW_COUNT; RETURN n; END $$;
CREATE OR REPLACE FUNCTION public.quote_security_reminders() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE h integer; b uuid; BEGIN
SELECT coalesce(reminder_hours,24),backup_admin INTO h,b FROM public.quote_security_settings WHERE id=1; h:=coalesce(h,24);
INSERT INTO public.quote_security_notifications(user_id,alert_id,kind)
SELECT assignee,id,'overdue' FROM public.quote_security_alerts WHERE assignee IS NOT NULL AND status!='resolved' AND created_at>now()-interval '90 days' AND created_at<now()-make_interval(hours=>h) ON CONFLICT DO NOTHING;
IF b IS NOT NULL AND public.has_role(b,'admin') THEN
INSERT INTO public.quote_security_notifications(user_id,alert_id,kind)
SELECT b,id,'escalated' FROM public.quote_security_alerts WHERE status='open' AND created_at>now()-interval '90 days' AND created_at<now()-make_interval(hours=>h) ON CONFLICT DO NOTHING;
INSERT INTO public.quote_audit(action,actor_hash,role,result,row_count) SELECT 'alert_update','system','system','success',count(*) FROM public.quote_security_notifications WHERE kind='escalated' AND created_at>now()-interval '1 minute' HAVING count(*)>0;
END IF;
PERFORM public.quote_deliver_notifications(NULL);
DELETE FROM public.quote_security_notifications WHERE created_at<=now()-interval '90 days'; END $$;
CREATE OR REPLACE FUNCTION public.quote_admin_notifications(p_user uuid) RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$ SELECT coalesce(jsonb_agg(jsonb_build_object('at',n.created_at,'event',n.kind,'id',n.alert_id,'notice',n.id,'delivery',n.delivery_status,'attempts',n.attempts)),'[]'::jsonb) FROM public.quote_security_notifications n JOIN public.quote_security_alerts a ON a.id=n.alert_id WHERE n.user_id=p_user AND (a.assignee=p_user OR n.kind='escalated') AND a.status!='resolved' AND n.created_at>now()-interval '90 days' AND a.created_at>now()-interval '90 days' $$;
CREATE OR REPLACE FUNCTION public.quote_notification_status() RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$ SELECT coalesce(jsonb_agg(jsonb_build_object('at',created_at,'event',kind,'id',alert_id,'notice',id,'delivery',delivery_status,'attempts',attempts) ORDER BY created_at DESC),'[]'::jsonb) FROM (SELECT * FROM public.quote_security_notifications WHERE created_at>now()-interval '90 days' ORDER BY created_at DESC LIMIT 100) s $$;
REVOKE ALL ON FUNCTION public.quote_deliver_notifications(uuid),public.quote_security_reminders(),public.quote_admin_notifications(uuid),public.quote_notification_status() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.quote_deliver_notifications(uuid),public.quote_security_reminders(),public.quote_admin_notifications(uuid),public.quote_notification_status() TO service_role;