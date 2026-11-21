ALTER TABLE public.quote_batch_results ADD COLUMN batch_id uuid;
CREATE INDEX ON public.quote_batch_results(batch_id,actor_hash);
CREATE FUNCTION public.quote_renew_atomic(p_hash text,p_new_hash text,p_email text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE r public.quote_resume_links%ROWTYPE; nid uuid; expiry timestamptz; BEGIN
SELECT * INTO r FROM public.quote_resume_links WHERE token_hash=p_hash FOR UPDATE;
IF NOT FOUND OR r.revoked_at IS NOT NULL OR r.replaced_by IS NOT NULL THEN RETURN jsonb_build_object('ok',false,'reason','invalid'); END IF;
IF r.failed_attempts>=5 THEN RETURN jsonb_build_object('ok',false,'reason','locked'); END IF;
IF length(trim(coalesce(r.draft->'contact'->>'email','')))=0 OR lower(trim(r.draft->'contact'->>'email'))!=lower(trim(p_email)) THEN
UPDATE public.quote_resume_links SET failed_attempts=failed_attempts+1 WHERE id=r.id;
INSERT INTO public.quote_events(event,link_id) VALUES('renew_failed',r.id);
RETURN jsonb_build_object('ok',false,'reason',CASE WHEN r.failed_attempts+1>=5 THEN 'locked' ELSE 'mismatch' END,'attemptsLeft',greatest(0,4-r.failed_attempts)); END IF;
expiry:=now()+interval '72 hours';
INSERT INTO public.quote_resume_links(token_hash,draft,expires_at) VALUES(p_new_hash,r.draft,expiry) RETURNING id INTO nid;
UPDATE public.quote_resume_links SET used_at=coalesce(used_at,now()),replaced_by=nid WHERE id=r.id;
INSERT INTO public.quote_events(event,link_id) VALUES('renew_success',nid);
RETURN jsonb_build_object('ok',true,'expiresAt',expiry); END $$;
CREATE FUNCTION public.quote_revoke_atomic(p_hash text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE root uuid; BEGIN
SELECT id INTO root FROM public.quote_resume_links WHERE token_hash=p_hash FOR UPDATE;
IF root IS NULL THEN RETURN; END IF;
WITH RECURSIVE links AS (SELECT id,replaced_by FROM public.quote_resume_links WHERE id=root UNION SELECT r.id,r.replaced_by FROM public.quote_resume_links r JOIN links l ON r.id=l.replaced_by)
UPDATE public.quote_resume_links SET revoked_at=now() WHERE id IN (SELECT id FROM links);
INSERT INTO public.quote_events(event,link_id) VALUES('resume_revoked',root); END $$;
REVOKE ALL ON FUNCTION public.quote_renew_atomic(text,text,text),public.quote_revoke_atomic(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.quote_renew_atomic(text,text,text),public.quote_revoke_atomic(text) TO service_role;