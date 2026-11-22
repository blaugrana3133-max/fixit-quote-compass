CREATE TABLE public.initial_admin_invitation(id integer PRIMARY KEY DEFAULT 1 CHECK(id=1),email text NOT NULL,claimed_at timestamptz);
GRANT ALL ON public.initial_admin_invitation TO service_role;
ALTER TABLE public.initial_admin_invitation ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.claim_initial_admin(p_user uuid,p_email text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE invitation public.initial_admin_invitation; BEGIN
PERFORM pg_advisory_xact_lock(783201);
SELECT * INTO invitation FROM public.initial_admin_invitation WHERE id=1 FOR UPDATE;
IF invitation.id IS NULL OR invitation.claimed_at IS NOT NULL OR lower(invitation.email)!=lower(p_email) OR EXISTS(SELECT 1 FROM public.user_roles WHERE role='admin') THEN RETURN false; END IF;
INSERT INTO public.user_roles(user_id,role) VALUES(p_user,'admin'); UPDATE public.initial_admin_invitation SET claimed_at=now() WHERE id=1; RETURN true; END $$;
REVOKE ALL ON FUNCTION public.claim_initial_admin(uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_initial_admin(uuid,text) TO service_role;
CREATE TABLE public.repairer_profiles(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid UNIQUE NOT NULL,company text NOT NULL,city text NOT NULL,postal_code text NOT NULL,phone text NOT NULL,email text NOT NULL,specialties text[] NOT NULL DEFAULT '{}',description text NOT NULL DEFAULT '',verified boolean NOT NULL DEFAULT false);
GRANT SELECT,INSERT,UPDATE ON public.repairer_profiles TO authenticated; GRANT SELECT ON public.repairer_profiles TO anon; GRANT ALL ON public.repairer_profiles TO service_role;
ALTER TABLE public.repairer_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY public_verified ON public.repairer_profiles FOR SELECT TO anon,authenticated USING(verified OR user_id=auth.uid());
CREATE POLICY own_registration ON public.repairer_profiles FOR INSERT TO authenticated WITH CHECK(user_id=auth.uid() AND NOT verified);
-- Edits use protected functions and clear verification; no direct UPDATE policy.
CREATE TABLE public.repair_interventions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),created_at timestamptz NOT NULL DEFAULT now(),request_id uuid NOT NULL REFERENCES public.repair_requests(id),repairer_id uuid NOT NULL REFERENCES public.repairer_profiles(id),client_id uuid,status text NOT NULL DEFAULT 'assigned' CHECK(status IN ('assigned','accepted','declined','in_progress','completed')),version integer NOT NULL DEFAULT 0, UNIQUE(request_id,repairer_id));
GRANT SELECT ON public.repair_interventions TO authenticated; GRANT ALL ON public.repair_interventions TO service_role;
ALTER TABLE public.repair_interventions ENABLE ROW LEVEL SECURITY;
CREATE POLICY participants ON public.repair_interventions FOR SELECT TO authenticated USING(client_id=auth.uid() OR EXISTS(SELECT 1 FROM public.repairer_profiles p WHERE p.id=repairer_id AND p.user_id=auth.uid() AND p.verified));
CREATE TABLE public.repair_quotes(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),created_at timestamptz NOT NULL DEFAULT now(),intervention_id uuid NOT NULL REFERENCES public.repair_interventions(id),amount_cents integer NOT NULL CHECK(amount_cents>0 AND amount_cents<=100000000),description text NOT NULL,valid_until timestamptz NOT NULL,status text NOT NULL DEFAULT 'sent' CHECK(status IN ('sent','accepted','declined')),version integer NOT NULL DEFAULT 0);
GRANT SELECT ON public.repair_quotes TO authenticated; GRANT ALL ON public.repair_quotes TO service_role;
ALTER TABLE public.repair_quotes ENABLE ROW LEVEL SECURITY;
CREATE POLICY quote_participants ON public.repair_quotes FOR SELECT TO authenticated USING(EXISTS(SELECT 1 FROM public.repair_interventions i WHERE i.id=intervention_id));
CREATE TABLE public.repair_intervention_history(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),created_at timestamptz NOT NULL DEFAULT now(),intervention_id uuid NOT NULL REFERENCES public.repair_interventions(id),status text NOT NULL,actor_id uuid NOT NULL);
GRANT SELECT ON public.repair_intervention_history TO authenticated; GRANT ALL ON public.repair_intervention_history TO service_role;
ALTER TABLE public.repair_intervention_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY history_participants ON public.repair_intervention_history FOR SELECT TO authenticated USING(EXISTS(SELECT 1 FROM public.repair_interventions i WHERE i.id=intervention_id));
CREATE FUNCTION public.change_intervention(p_id uuid,p_user uuid,p_version integer,p_status text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE current public.repair_interventions; BEGIN
SELECT i.* INTO current FROM public.repair_interventions i JOIN public.repairer_profiles p ON p.id=i.repairer_id WHERE i.id=p_id AND p.user_id=p_user AND p.verified FOR UPDATE OF i;
IF current.id IS NULL OR current.version!=p_version OR NOT ((current.status='assigned' AND p_status IN ('accepted','declined')) OR (current.status='accepted' AND p_status='in_progress') OR (current.status='in_progress' AND p_status='completed')) THEN RETURN false; END IF;
UPDATE public.repair_interventions SET status=p_status,version=version+1 WHERE id=p_id; INSERT INTO public.repair_intervention_history(intervention_id,status,actor_id) VALUES(p_id,p_status,p_user); RETURN true; END $$;
CREATE FUNCTION public.respond_repair_quote(p_id uuid,p_user uuid,p_version integer,p_status text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE q public.repair_quotes; BEGIN
SELECT r.* INTO q FROM public.repair_quotes r JOIN public.repair_interventions i ON i.id=r.intervention_id WHERE r.id=p_id AND i.client_id=p_user FOR UPDATE OF r;
IF q.id IS NULL OR q.version!=p_version OR q.status!='sent' OR q.valid_until<=now() OR p_status NOT IN ('accepted','declined') THEN RETURN false; END IF;
UPDATE public.repair_quotes SET status=p_status,version=version+1 WHERE id=p_id; RETURN true; END $$;
REVOKE ALL ON FUNCTION public.change_intervention(uuid,uuid,integer,text),public.respond_repair_quote(uuid,uuid,integer,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.change_intervention(uuid,uuid,integer,text),public.respond_repair_quote(uuid,uuid,integer,text) TO service_role;