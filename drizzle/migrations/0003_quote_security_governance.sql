CREATE TYPE public.app_role AS ENUM ('admin','security_reviewer','security_operator');
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL, role public.app_role NOT NULL, UNIQUE(user_id,role));
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own role" ON public.user_roles FOR SELECT TO authenticated USING (user_id=auth.uid());
CREATE FUNCTION public.has_role(_user_id uuid,_role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role) $$;
REVOKE ALL ON FUNCTION public.has_role(uuid,public.app_role) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid,public.app_role) TO authenticated,service_role;
CREATE TABLE public.quote_audit (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), action text NOT NULL CHECK(action IN ('view','export','download','delete','retention_delete','denied','alert_update')), actor_hash text NOT NULL, row_count integer NOT NULL DEFAULT 0);
GRANT ALL ON public.quote_audit TO service_role;
ALTER TABLE public.quote_audit ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.quote_security_alerts (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), kind text NOT NULL CHECK(kind IN ('unauthorized','unusual_volume','abnormal_resume')), actor_hash text NOT NULL, occurrences integer NOT NULL DEFAULT 1, status text NOT NULL DEFAULT 'open' CHECK(status IN ('open','investigating','resolved')), severity text NOT NULL DEFAULT 'high' CHECK(severity IN ('medium','high','critical')));
GRANT ALL ON public.quote_security_alerts TO service_role;
ALTER TABLE public.quote_security_alerts ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.quote_event_exports (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL, actor_hash text NOT NULL, payload jsonb NOT NULL);
GRANT ALL ON public.quote_event_exports TO service_role;
ALTER TABLE public.quote_event_exports ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.quote_alert_occurrences (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), alert_id uuid NOT NULL REFERENCES public.quote_security_alerts(id) ON DELETE CASCADE);
GRANT ALL ON public.quote_alert_occurrences TO service_role;
ALTER TABLE public.quote_alert_occurrences ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.quote_alert_actions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), alert_id uuid NOT NULL REFERENCES public.quote_security_alerts(id) ON DELETE CASCADE, actor_hash text NOT NULL, status text NOT NULL CHECK(status IN ('open','investigating','resolved')));
GRANT ALL ON public.quote_alert_actions TO service_role;
ALTER TABLE public.quote_alert_actions ENABLE ROW LEVEL SECURITY;
CREATE INDEX ON public.quote_events(created_at);
CREATE INDEX ON public.quote_audit(actor_hash,created_at);
CREATE INDEX ON public.quote_security_alerts(kind,actor_hash,created_at);
CREATE INDEX ON public.quote_event_exports(expires_at);
CREATE INDEX ON public.quote_alert_actions(alert_id);
CREATE INDEX ON public.quote_alert_occurrences(alert_id);
ALTER TABLE public.quote_resume_links ADD COLUMN revoked_at timestamptz;
CREATE FUNCTION public.quote_alert(p_kind text,p_actor text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE aid uuid; BEGIN
PERFORM pg_advisory_xact_lock(hashtext(p_kind||p_actor));
SELECT id INTO aid FROM public.quote_security_alerts WHERE kind=p_kind AND actor_hash=p_actor AND status!='resolved' AND created_at>now()-interval '15 minutes' ORDER BY created_at DESC LIMIT 1;
IF aid IS NULL THEN INSERT INTO public.quote_security_alerts(kind,actor_hash,severity) VALUES(p_kind,p_actor,CASE WHEN p_kind='unauthorized' THEN 'critical' ELSE 'high' END) RETURNING id INTO aid;
ELSE UPDATE public.quote_security_alerts SET occurrences=occurrences+1 WHERE id=aid; END IF;
INSERT INTO public.quote_alert_occurrences(alert_id) VALUES(aid);
END $$;
CREATE FUNCTION public.quote_record_attempt(p_actor text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE n integer; BEGIN
PERFORM pg_advisory_xact_lock(hashtext('resume'||p_actor));
INSERT INTO public.quote_audit(action,actor_hash) VALUES('denied',p_actor);
SELECT count(*) INTO n FROM public.quote_audit WHERE actor_hash=p_actor AND action='denied' AND created_at>now()-interval '15 minutes';
IF n>=10 THEN PERFORM public.quote_alert('abnormal_resume',p_actor); END IF;
RETURN n<=10;
END $$;
CREATE FUNCTION public.quote_event_monitor() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE n integer; subject text; BEGIN
IF NEW.event IN ('renew_failed','resume_invalid','resume_locked','resume_used','resume_expired') THEN
subject:=encode(digest(coalesce(NEW.link_id::text,'unknown'),'sha256'),'hex');
SELECT count(*) INTO n FROM public.quote_events WHERE link_id IS NOT DISTINCT FROM NEW.link_id AND created_at>now()-interval '15 minutes' AND event IN ('renew_failed','resume_invalid','resume_locked','resume_used','resume_expired');
IF n>=5 THEN PERFORM public.quote_alert('abnormal_resume',subject); END IF;
END IF; RETURN NEW; END $$;
CREATE TRIGGER quote_event_monitor AFTER INSERT ON public.quote_events FOR EACH ROW EXECUTE FUNCTION public.quote_event_monitor();
CREATE FUNCTION public.quote_journal(p_action text,p_actor text,p_surface text DEFAULT 'events',p_filter text DEFAULT '',p_before timestamptz DEFAULT NULL,p_export uuid DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE result jsonb; n integer:=0; ex uuid; expiry timestamptz; BEGIN
IF p_action NOT IN ('view','export','download','delete') OR p_surface NOT IN ('events','audit','alerts') THEN RAISE EXCEPTION 'Invalid operation'; END IF;
PERFORM pg_advisory_xact_lock(hashtext('journal'||p_actor));
SELECT coalesce(sum(row_count),0) INTO n FROM public.quote_audit WHERE actor_hash=p_actor AND action IN ('view','export','download') AND created_at>now()-interval '15 minutes';
IF n>=1000 THEN PERFORM public.quote_alert('unusual_volume',p_actor); RETURN jsonb_build_object('limited',true); END IF;
IF p_action='download' THEN
SELECT payload INTO result FROM public.quote_event_exports WHERE id=p_export AND actor_hash=p_actor AND expires_at>now() AND created_at>now()-interval '90 days';
IF result IS NULL THEN RETURN jsonb_build_object('expired',true); END IF;
n:=jsonb_array_length(result);
ELSIF p_action='delete' THEN
IF p_before IS NULL OR p_before>now() THEN RAISE EXCEPTION 'Invalid cutoff'; END IF;
DELETE FROM public.quote_events WHERE id IN (SELECT id FROM public.quote_events WHERE created_at<p_before ORDER BY created_at LIMIT 500);
GET DIAGNOSTICS n=ROW_COUNT;
DELETE FROM public.quote_event_exports WHERE expires_at>now();
result:='[]'::jsonb;
ELSE
IF p_surface='events' THEN
SELECT coalesce(jsonb_agg(jsonb_build_object('at',created_at,'event',event)),'[]'::jsonb), min(created_at)+interval '90 days' INTO result,expiry FROM (SELECT created_at,event FROM public.quote_events WHERE created_at>now()-interval '90 days' AND (p_filter='' OR event=p_filter) ORDER BY created_at DESC LIMIT 100) s;
ELSIF p_surface='audit' THEN
SELECT coalesce(jsonb_agg(jsonb_build_object('at',created_at,'event',action,'count',row_count,'actor',left(actor_hash,12))),'[]'::jsonb),min(created_at)+interval '90 days' INTO result,expiry FROM (SELECT created_at,action,row_count,actor_hash FROM public.quote_audit WHERE created_at>now()-interval '90 days' AND (p_filter='' OR action=p_filter) ORDER BY created_at DESC LIMIT 100) s;
ELSE
SELECT coalesce(jsonb_agg(jsonb_build_object('at',created_at,'event',kind,'count',occurrences,'id',id,'status',status,'severity',severity)),'[]'::jsonb),min(created_at)+interval '90 days' INTO result,expiry FROM (SELECT id,created_at,kind,occurrences,status,severity FROM public.quote_security_alerts WHERE created_at>now()-interval '90 days' AND (p_filter='' OR kind=p_filter OR status=p_filter OR severity=p_filter) ORDER BY CASE severity WHEN 'critical' THEN 0 WHEN 'high' THEN 1 ELSE 2 END,created_at DESC LIMIT 100) s;
END IF;
n:=jsonb_array_length(result);
IF p_action='export' THEN
INSERT INTO public.quote_event_exports(actor_hash,payload,expires_at) VALUES(p_actor,result,coalesce(expiry,now()+interval '90 days')) RETURNING id INTO ex;
END IF;
END IF;
INSERT INTO public.quote_audit(action,actor_hash,row_count) VALUES(p_action,p_actor,n);
IF n>0 AND (SELECT coalesce(sum(row_count),0) FROM public.quote_audit WHERE actor_hash=p_actor AND action IN ('view','export','download') AND created_at>now()-interval '15 minutes')>=1000 THEN PERFORM public.quote_alert('unusual_volume',p_actor); END IF;
RETURN jsonb_build_object('rows',result,'count',n,'exportId',ex,'expiresAt',expiry);
END $$;
CREATE FUNCTION public.quote_retention_cleanup() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE n integer; total integer:=0; BEGIN
DELETE FROM public.quote_alert_occurrences WHERE created_at<=now()-interval '90 days';
DELETE FROM public.quote_alert_actions WHERE created_at<=now()-interval '90 days';
DELETE FROM public.quote_events WHERE created_at<=now()-interval '90 days'; GET DIAGNOSTICS n=ROW_COUNT; total:=total+n;
DELETE FROM public.quote_event_exports WHERE expires_at<=now() OR created_at<=now()-interval '90 days'; GET DIAGNOSTICS n=ROW_COUNT; total:=total+n;
DELETE FROM public.quote_security_alerts WHERE created_at<=now()-interval '90 days'; GET DIAGNOSTICS n=ROW_COUNT; total:=total+n;
DELETE FROM public.quote_audit WHERE created_at<=now()-interval '90 days'; GET DIAGNOSTICS n=ROW_COUNT; total:=total+n;
IF total>0 THEN INSERT INTO public.quote_audit(action,actor_hash,row_count) VALUES('retention_delete','system',total); END IF; RETURN total;
END $$;
REVOKE ALL ON FUNCTION public.quote_alert(text,text),public.quote_record_attempt(text),public.quote_event_monitor(),public.quote_journal(text,text,text,text,timestamptz,uuid),public.quote_retention_cleanup() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.quote_alert(text,text),public.quote_record_attempt(text),public.quote_journal(text,text,text,text,timestamptz,uuid),public.quote_retention_cleanup() TO service_role;
CREATE FUNCTION public.quote_alert_detail(p_id uuid) RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$ SELECT jsonb_build_object('occurrences',coalesce((SELECT jsonb_agg(jsonb_build_object('id',id,'at',created_at)) FROM public.quote_alert_occurrences WHERE alert_id=p_id AND created_at>now()-interval '90 days'),'[]'::jsonb),'actions',coalesce((SELECT jsonb_agg(jsonb_build_object('at',created_at,'status',status,'actor',left(actor_hash,12))) FROM public.quote_alert_actions WHERE alert_id=p_id AND created_at>now()-interval '90 days'),'[]'::jsonb)) WHERE EXISTS(SELECT 1 FROM public.quote_security_alerts WHERE id=p_id AND created_at>now()-interval '90 days') $$;
CREATE FUNCTION public.quote_alert_update(p_id uuid,p_status text,p_actor text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
UPDATE public.quote_security_alerts SET status=p_status WHERE id=p_id AND created_at>now()-interval '90 days';
IF NOT FOUND THEN RETURN false; END IF;
INSERT INTO public.quote_alert_actions(alert_id,actor_hash,status) VALUES(p_id,p_actor,p_status);
INSERT INTO public.quote_audit(action,actor_hash,row_count) VALUES('alert_update',p_actor,1); RETURN true; END $$;
REVOKE ALL ON FUNCTION public.quote_alert_detail(uuid),public.quote_alert_update(uuid,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.quote_alert_detail(uuid),public.quote_alert_update(uuid,text,text) TO service_role;
CREATE EXTENSION IF NOT EXISTS pg_cron;