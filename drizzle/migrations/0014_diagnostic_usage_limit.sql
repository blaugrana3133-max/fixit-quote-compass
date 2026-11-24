CREATE TABLE public.diagnostic_usage (user_id uuid PRIMARY KEY, window_start timestamptz NOT NULL DEFAULT now(), attempts integer NOT NULL DEFAULT 1 CHECK(attempts BETWEEN 1 AND 5));
GRANT ALL ON public.diagnostic_usage TO service_role;
ALTER TABLE public.diagnostic_usage ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.claim_diagnostic_attempt(p_user uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE claimed uuid; BEGIN
INSERT INTO public.diagnostic_usage(user_id) VALUES(p_user) ON CONFLICT(user_id) DO UPDATE SET window_start=CASE WHEN diagnostic_usage.window_start<=now()-interval '1 hour' THEN now() ELSE diagnostic_usage.window_start END, attempts=CASE WHEN diagnostic_usage.window_start<=now()-interval '1 hour' THEN 1 ELSE diagnostic_usage.attempts+1 END WHERE diagnostic_usage.window_start<=now()-interval '1 hour' OR diagnostic_usage.attempts<5 RETURNING user_id INTO claimed;
RETURN claimed IS NOT NULL; END $$;
REVOKE ALL ON FUNCTION public.claim_diagnostic_attempt(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_diagnostic_attempt(uuid) TO service_role;