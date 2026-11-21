CREATE TABLE public.quote_security_settings(id integer PRIMARY KEY DEFAULT 1 CHECK(id=1),denied_threshold integer NOT NULL DEFAULT 3 CHECK(denied_threshold BETWEEN 1 AND 100),window_minutes integer NOT NULL DEFAULT 15 CHECK(window_minutes BETWEEN 1 AND 1440),reminder_hours integer NOT NULL DEFAULT 24 CHECK(reminder_hours BETWEEN 1 AND 720));
GRANT ALL ON public.quote_security_settings TO service_role;
ALTER TABLE public.quote_security_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_security_alerts ADD COLUMN assignee uuid;
ALTER TABLE public.quote_alert_actions ADD COLUMN comment_code text;
ALTER TABLE public.quote_alert_actions ADD COLUMN assignee_hash text;
CREATE TABLE public.quote_alert_audit_links(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),created_at timestamptz NOT NULL DEFAULT now(),alert_id uuid NOT NULL REFERENCES public.quote_security_alerts(id) ON DELETE CASCADE,audit_id uuid NOT NULL REFERENCES public.quote_audit(id) ON DELETE CASCADE);
GRANT ALL ON public.quote_alert_audit_links TO service_role;
ALTER TABLE public.quote_alert_audit_links ENABLE ROW LEVEL SECURITY;
CREATE INDEX ON public.quote_alert_audit_links(alert_id);
CREATE INDEX ON public.quote_alert_audit_links(audit_id);
CREATE FUNCTION public.quote_denied(p_actor text,p_role text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE n integer; threshold integer; minutes integer; aid uuid; eid uuid; BEGIN
SELECT denied_threshold,window_minutes INTO threshold,minutes FROM public.quote_security_settings WHERE id=1;
threshold:=coalesce(threshold,3);minutes:=coalesce(minutes,15);
INSERT INTO public.quote_audit(action,actor_hash,role,result) VALUES('denied',p_actor,p_role,'denied') RETURNING id INTO eid;
SELECT count(*) INTO n FROM public.quote_audit WHERE action='denied' AND role=p_role AND created_at>now()-make_interval(mins=>minutes);
IF n>=threshold THEN
PERFORM public.quote_alert('unauthorized',encode(digest('role:'||p_role,'sha256'),'hex'));
SELECT id INTO aid FROM public.quote_security_alerts WHERE kind='unauthorized' AND actor_hash=encode(digest('role:'||p_role,'sha256'),'hex') ORDER BY created_at DESC LIMIT 1;
INSERT INTO public.quote_alert_audit_links(alert_id,audit_id) SELECT aid,id FROM public.quote_audit WHERE action='denied' AND role=p_role AND created_at>now()-make_interval(mins=>minutes) AND NOT EXISTS(SELECT 1 FROM public.quote_alert_audit_links WHERE alert_id=aid AND audit_id=quote_audit.id);
END IF; END $$;
REVOKE ALL ON FUNCTION public.quote_denied(text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.quote_denied(text,text) TO service_role;
CREATE FUNCTION public.quote_alert_resolve(p_id uuid,p_status text,p_actor text,p_version integer,p_comment text,p_role text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF p_status='resolved' AND (p_comment IS NULL OR p_comment NOT IN ('verified','false_positive','mitigated')) THEN RAISE EXCEPTION 'Resolution reason required'; END IF;
UPDATE public.quote_security_alerts SET status=p_status,version=version+1 WHERE id=p_id AND version=p_version AND created_at>now()-interval '90 days';
IF NOT FOUND THEN INSERT INTO public.quote_audit(action,actor_hash,role,result) VALUES('alert_update',p_actor,p_role,'conflict'); RETURN 'conflict'; END IF;
INSERT INTO public.quote_alert_actions(alert_id,actor_hash,status,comment_code) VALUES(p_id,p_actor,p_status,p_comment);
INSERT INTO public.quote_audit(action,actor_hash,row_count,role,result) VALUES('alert_update',p_actor,1,p_role,'success'); RETURN 'success'; END $$;
REVOKE ALL ON FUNCTION public.quote_alert_resolve(uuid,text,text,integer,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.quote_alert_resolve(uuid,text,text,integer,text,text) TO service_role;
REVOKE EXECUTE ON FUNCTION public.quote_alert_apply(uuid,text,text,integer) FROM service_role;
CREATE FUNCTION public.quote_alert_assign(p_id uuid,p_assignee uuid,p_actor text,p_version integer,p_role text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE s text; BEGIN
IF p_assignee IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p_assignee AND role IN ('admin','security_operator')) THEN RETURN 'error'; END IF;
UPDATE public.quote_security_alerts SET assignee=p_assignee,version=version+1 WHERE id=p_id AND version=p_version AND created_at>now()-interval '90 days' RETURNING status INTO s;
IF NOT FOUND THEN RETURN 'conflict'; END IF;
INSERT INTO public.quote_alert_actions(alert_id,actor_hash,status,assignee_hash) VALUES(p_id,p_actor,s,CASE WHEN p_assignee IS NULL THEN 'unassigned' ELSE encode(digest(p_assignee::text,'sha256'),'hex') END);
INSERT INTO public.quote_audit(action,actor_hash,role,result,row_count) VALUES('alert_update',p_actor,p_role,'success',1); RETURN 'success'; END $$;
REVOKE ALL ON FUNCTION public.quote_alert_assign(uuid,uuid,text,integer,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.quote_alert_assign(uuid,uuid,text,integer,text) TO service_role;