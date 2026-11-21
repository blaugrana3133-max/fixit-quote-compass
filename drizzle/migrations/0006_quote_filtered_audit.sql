ALTER TABLE public.quote_audit DROP CONSTRAINT quote_audit_action_check;
ALTER TABLE public.quote_audit ADD CONSTRAINT quote_audit_action_check CHECK(action IN ('view','export','download','delete','retention_delete','denied','alert_update','role_grant','role_revoke'));
CREATE FUNCTION public.quote_role_history() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE uid uuid; r text; a text; BEGIN
IF TG_OP='DELETE' THEN uid:=OLD.user_id;r:=OLD.role::text;a:='role_revoke'; ELSE uid:=NEW.user_id;r:=NEW.role::text;a:='role_grant'; END IF;
INSERT INTO public.quote_audit(action,actor_hash,role,result) VALUES(a,CASE WHEN auth.uid() IS NULL THEN 'system' ELSE encode(digest(auth.uid()::text,'sha256'),'hex') END,r,'success');
RETURN NULL; END $$;
CREATE TRIGGER quote_role_history AFTER INSERT OR DELETE ON public.user_roles FOR EACH ROW EXECUTE FUNCTION public.quote_role_history();
REVOKE ALL ON FUNCTION public.quote_role_history() FROM PUBLIC,anon,authenticated;
CREATE FUNCTION public.quote_filtered_export(p_actor text,p_surface text,p_rows jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE eid uuid; expiry timestamptz; BEGIN
IF jsonb_array_length(p_rows)>100 THEN RAISE EXCEPTION 'Too many rows'; END IF;
SELECT min((r->>'at')::timestamptz)+interval '90 days' INTO expiry FROM jsonb_array_elements(p_rows) r;
expiry:=coalesce(expiry,now()+interval '90 days');
IF expiry<=now() THEN RAISE EXCEPTION 'Expired'; END IF;
INSERT INTO public.quote_event_exports(actor_hash,payload,expires_at) VALUES(p_actor,p_rows,expiry) RETURNING id INTO eid;
RETURN jsonb_build_object('exportId',eid,'expiresAt',expiry); END $$;
REVOKE ALL ON FUNCTION public.quote_filtered_export(text,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.quote_filtered_export(text,text,jsonb) TO service_role;