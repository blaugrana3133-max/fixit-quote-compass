ALTER TABLE public.quote_security_alerts ADD COLUMN version integer NOT NULL DEFAULT 0;
CREATE FUNCTION public.quote_alert_apply(p_id uuid,p_status text,p_actor text,p_version integer) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
UPDATE public.quote_security_alerts SET status=p_status,version=version+1 WHERE id=p_id AND version=p_version AND created_at>now()-interval '90 days';
IF NOT FOUND THEN RETURN 'conflict'; END IF;
INSERT INTO public.quote_alert_actions(alert_id,actor_hash,status) VALUES(p_id,p_actor,p_status);
INSERT INTO public.quote_audit(action,actor_hash,row_count) VALUES('alert_update',p_actor,1); RETURN 'success'; END $$;
REVOKE ALL ON FUNCTION public.quote_alert_apply(uuid,text,text,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.quote_alert_apply(uuid,text,text,integer) TO service_role;
REVOKE EXECUTE ON FUNCTION public.quote_alert_update(uuid,text,text) FROM service_role;
CREATE FUNCTION public.quote_alert_list() RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$ SELECT coalesce(jsonb_agg(jsonb_build_object('id',id,'at',created_at,'event',kind,'count',occurrences,'status',status,'severity',severity,'version',version)),'[]'::jsonb) FROM (SELECT * FROM public.quote_security_alerts WHERE created_at>now()-interval '90 days' ORDER BY CASE severity WHEN 'critical' THEN 0 WHEN 'high' THEN 1 ELSE 2 END,created_at DESC LIMIT 100) s $$;
REVOKE ALL ON FUNCTION public.quote_alert_list() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.quote_alert_list() TO service_role;