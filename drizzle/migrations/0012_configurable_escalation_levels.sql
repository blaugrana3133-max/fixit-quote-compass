ALTER TABLE public.quote_security_settings ADD COLUMN escalation_levels jsonb NOT NULL DEFAULT '[]'::jsonb;
UPDATE public.quote_security_settings SET escalation_levels=jsonb_build_array(jsonb_build_object('hours',reminder_hours,'recipients',jsonb_build_array(backup_admin))) WHERE backup_admin IS NOT NULL;
COMMENT ON COLUMN public.quote_security_settings.backup_admin IS 'DEPRECATED: replaced by escalation_levels';
ALTER TABLE public.quote_security_notifications ADD COLUMN escalation_level integer NOT NULL DEFAULT 0;
ALTER TABLE public.quote_security_notifications DROP CONSTRAINT quote_security_notifications_user_id_alert_id_kind_key;
CREATE UNIQUE INDEX quote_notice_level_unique ON public.quote_security_notifications(user_id,alert_id,kind,escalation_level);
CREATE OR REPLACE FUNCTION public.quote_save_security_settings(p_denied integer,p_minutes integer,p_hours integer,p_levels jsonb,p_actor text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v jsonb; previous integer:=0; recipient text; BEGIN
IF p_denied NOT BETWEEN 1 AND 100 OR p_minutes NOT BETWEEN 1 AND 1440 OR p_hours NOT BETWEEN 1 AND 720 OR jsonb_typeof(p_levels)!='array' OR jsonb_array_length(p_levels)>5 THEN RAISE EXCEPTION 'Invalid configuration'; END IF;
FOR v IN SELECT value FROM jsonb_array_elements(p_levels) LOOP
IF (v->>'hours')::integer<=previous OR (v->>'hours')::integer>2160 OR jsonb_typeof(v->'recipients')!='array' OR jsonb_array_length(v->'recipients') NOT BETWEEN 1 AND 20 THEN RAISE EXCEPTION 'Invalid escalation'; END IF;
previous:=(v->>'hours')::integer;
FOR recipient IN SELECT jsonb_array_elements_text(v->'recipients') LOOP
IF NOT public.has_role(recipient::uuid,'admin') THEN RAISE EXCEPTION 'Invalid recipient'; END IF;
END LOOP;
END LOOP;
INSERT INTO public.quote_security_settings(id,denied_threshold,window_minutes,reminder_hours,escalation_levels) VALUES(1,p_denied,p_minutes,p_hours,p_levels) ON CONFLICT(id) DO UPDATE SET denied_threshold=excluded.denied_threshold,window_minutes=excluded.window_minutes,reminder_hours=excluded.reminder_hours,escalation_levels=excluded.escalation_levels;
INSERT INTO public.quote_audit(action,actor_hash,role,result) VALUES('alert_update',p_actor,'admin','success'); END $$;
CREATE OR REPLACE FUNCTION public.quote_deliver_notifications(p_only uuid DEFAULT NULL) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE n integer; BEGIN
WITH updated AS (UPDATE public.quote_security_notifications s SET attempts=s.attempts+1,last_attempt_at=now(),delivery_status=CASE WHEN EXISTS(SELECT 1 FROM public.user_roles r WHERE r.user_id=s.user_id AND r.role IN ('admin','security_operator')) THEN 'sent' ELSE 'failed' END WHERE s.delivery_status!='sent' AND s.attempts<3 AND s.created_at>now()-interval '90 days' AND EXISTS(SELECT 1 FROM public.quote_security_alerts a WHERE a.id=s.alert_id AND a.status!='resolved' AND a.created_at>now()-interval '90 days') AND (p_only IS NULL OR s.id=p_only) AND (p_only IS NOT NULL OR s.last_attempt_at IS NULL OR s.last_attempt_at<=now()-interval '1 hour') RETURNING s.id)
SELECT count(*) INTO n FROM updated;
IF n>0 THEN INSERT INTO public.quote_audit(action,actor_hash,role,result,row_count) VALUES('alert_update','system','system','success',n); END IF;
RETURN n; END $$;
CREATE OR REPLACE FUNCTION public.quote_security_reminders() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE h integer; levels jsonb; v jsonb; idx integer:=0; BEGIN
SELECT reminder_hours,escalation_levels INTO h,levels FROM public.quote_security_settings WHERE id=1;
INSERT INTO public.quote_security_notifications(user_id,alert_id,kind) SELECT assignee,id,'overdue' FROM public.quote_security_alerts WHERE assignee IS NOT NULL AND status!='resolved' AND created_at>now()-interval '90 days' AND created_at<=now()-make_interval(hours=>coalesce(h,24)) ON CONFLICT DO NOTHING;
FOR v IN SELECT value FROM jsonb_array_elements(coalesce(levels,'[]'::jsonb)) LOOP
idx:=idx+1;
WITH notices AS (INSERT INTO public.quote_security_notifications(user_id,alert_id,kind,escalation_level) SELECT r.value::uuid,a.id,'escalated',idx FROM public.quote_security_alerts a CROSS JOIN jsonb_array_elements_text(v->'recipients') r WHERE a.status='open' AND a.created_at>now()-interval '90 days' AND a.created_at<=now()-make_interval(hours=>(v->>'hours')::integer) AND public.has_role(r.value::uuid,'admin') ON CONFLICT DO NOTHING RETURNING alert_id), log AS (INSERT INTO public.quote_audit(action,actor_hash,role,result,row_count) SELECT 'alert_update','system','system','success',count(*) FROM notices HAVING count(*)>0 RETURNING id) INSERT INTO public.quote_alert_audit_links(alert_id,audit_id) SELECT DISTINCT n.alert_id,l.id FROM notices n CROSS JOIN log l;
END LOOP;
PERFORM public.quote_deliver_notifications(NULL);
DELETE FROM public.quote_security_notifications WHERE created_at<=now()-interval '90 days'; END $$;
REVOKE ALL ON FUNCTION public.quote_save_security_settings(integer,integer,integer,jsonb,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.quote_save_security_settings(integer,integer,integer,jsonb,text) TO service_role;