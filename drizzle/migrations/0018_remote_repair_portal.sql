CREATE TABLE public.repair_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  intervention_id uuid NOT NULL REFERENCES public.repair_interventions(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL,
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 4000),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX repair_messages_intervention_created_idx ON public.repair_messages(intervention_id, created_at);
REVOKE ALL ON public.repair_messages FROM anon, authenticated;
GRANT ALL ON public.repair_messages TO service_role;
ALTER TABLE public.repair_messages ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.repair_video_rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  intervention_id uuid NOT NULL UNIQUE REFERENCES public.repair_interventions(id) ON DELETE CASCADE,
  room_key uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT now() + interval '24 hours'
);
REVOKE ALL ON public.repair_video_rooms FROM anon, authenticated;
GRANT ALL ON public.repair_video_rooms TO service_role;
ALTER TABLE public.repair_video_rooms ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.repair_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id uuid NOT NULL UNIQUE REFERENCES public.repair_quotes(id),
  client_id uuid NOT NULL,
  stripe_session_id text NOT NULL UNIQUE,
  amount_cents integer NOT NULL CHECK (amount_cents > 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','expired')),
  created_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz
);
REVOKE ALL ON public.repair_payments FROM anon, authenticated;
GRANT ALL ON public.repair_payments TO service_role;
ALTER TABLE public.repair_payments ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.repairnow_link_own_requests(p_user uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,auth AS $$
DECLARE v_email text; v_count integer;
BEGIN
  SELECT lower(email) INTO v_email FROM auth.users
  WHERE id=p_user AND email_confirmed_at IS NOT NULL;
  IF v_email IS NULL THEN RETURN 0; END IF;
  UPDATE public.repair_requests SET user_id=p_user
  WHERE user_id IS NULL AND lower(email)=v_email;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  UPDATE public.repair_interventions i SET client_id=p_user
  WHERE i.client_id IS NULL AND EXISTS (
    SELECT 1 FROM public.repair_requests r WHERE r.id=i.request_id AND r.user_id=p_user
  );
  RETURN v_count;
END $$;

CREATE OR REPLACE FUNCTION public.repairnow_send_message(p_user uuid,p_intervention uuid,p_body text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_id uuid;
BEGIN
  IF char_length(trim(coalesce(p_body,''))) NOT BETWEEN 1 AND 4000 THEN RAISE EXCEPTION 'Message invalide'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.repair_interventions i
    WHERE i.id=p_intervention AND i.status IN ('assigned','accepted','in_progress')
      AND (i.client_id=p_user OR EXISTS (
        SELECT 1 FROM public.repairer_profiles rp WHERE rp.id=i.repairer_id AND rp.user_id=p_user AND rp.verified
      ))
  ) THEN RAISE EXCEPTION 'Conversation inaccessible'; END IF;
  INSERT INTO public.repair_messages(intervention_id,sender_id,body)
  VALUES(p_intervention,p_user,trim(p_body)) RETURNING id INTO v_id;
  RETURN jsonb_build_object('id',v_id);
END $$;

CREATE OR REPLACE FUNCTION public.repairnow_list_messages(p_user uuid,p_intervention uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.repair_interventions i
    WHERE i.id=p_intervention AND (i.client_id=p_user OR EXISTS (
      SELECT 1 FROM public.repairer_profiles rp WHERE rp.id=i.repairer_id AND rp.user_id=p_user AND rp.verified
    ))
  ) THEN RAISE EXCEPTION 'Conversation inaccessible'; END IF;
  RETURN coalesce((
    SELECT jsonb_agg(jsonb_build_object('id',m.id,'sender_id',m.sender_id,'body',m.body,'created_at',m.created_at) ORDER BY m.created_at)
    FROM (
      SELECT id,sender_id,body,created_at FROM public.repair_messages
      WHERE intervention_id=p_intervention ORDER BY created_at DESC LIMIT 100
    ) m
  ),'[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.repairnow_video_room(p_user uuid,p_intervention uuid)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_room text;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.repair_interventions i
    WHERE i.id=p_intervention AND i.status IN ('assigned','accepted','in_progress')
      AND (i.client_id=p_user OR EXISTS (
        SELECT 1 FROM public.repairer_profiles rp WHERE rp.id=i.repairer_id AND rp.user_id=p_user AND rp.verified
      ))
  ) THEN RAISE EXCEPTION 'Intervention inaccessible'; END IF;
  INSERT INTO public.repair_video_rooms(intervention_id,created_by,expires_at)
  VALUES(p_intervention,p_user,now()+interval '24 hours')
  ON CONFLICT(intervention_id) DO UPDATE SET
    room_key=CASE WHEN repair_video_rooms.expires_at<=now() THEN gen_random_uuid() ELSE repair_video_rooms.room_key END,
    created_by=CASE WHEN repair_video_rooms.expires_at<=now() THEN EXCLUDED.created_by ELSE repair_video_rooms.created_by END,
    created_at=CASE WHEN repair_video_rooms.expires_at<=now() THEN now() ELSE repair_video_rooms.created_at END,
    expires_at=CASE WHEN repair_video_rooms.expires_at<=now() THEN EXCLUDED.expires_at ELSE repair_video_rooms.expires_at END
  RETURNING room_key::text INTO v_room;
  RETURN v_room;
END $$;

CREATE OR REPLACE FUNCTION public.repairnow_record_checkout(p_user uuid,p_quote uuid,p_session text,p_amount integer)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.repair_quotes q JOIN public.repair_interventions i ON i.id=q.intervention_id
    WHERE q.id=p_quote AND q.status='accepted' AND i.client_id=p_user AND q.amount_cents=p_amount
  ) OR EXISTS (SELECT 1 FROM public.repair_payments WHERE quote_id=p_quote AND status='paid') THEN RETURN false; END IF;
  INSERT INTO public.repair_payments(quote_id,client_id,stripe_session_id,amount_cents)
  VALUES(p_quote,p_user,p_session,p_amount)
  ON CONFLICT(quote_id) DO UPDATE SET stripe_session_id=EXCLUDED.stripe_session_id,
    amount_cents=EXCLUDED.amount_cents,status='pending',paid_at=NULL,created_at=now()
  WHERE public.repair_payments.status!='paid';
  RETURN true;
END $$;

CREATE OR REPLACE FUNCTION public.repairnow_mark_checkout_paid(p_user uuid,p_quote uuid,p_session text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
  UPDATE public.repair_payments SET status='paid',paid_at=coalesce(paid_at,now())
  WHERE client_id=p_user AND quote_id=p_quote AND stripe_session_id=p_session;
  RETURN FOUND;
END $$;

REVOKE ALL ON FUNCTION public.repairnow_link_own_requests(uuid),
 public.repairnow_send_message(uuid,uuid,text),public.repairnow_list_messages(uuid,uuid),
 public.repairnow_video_room(uuid,uuid),public.repairnow_record_checkout(uuid,uuid,text,integer),
 public.repairnow_mark_checkout_paid(uuid,uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.repairnow_link_own_requests(uuid),
 public.repairnow_send_message(uuid,uuid,text),public.repairnow_list_messages(uuid,uuid),
 public.repairnow_video_room(uuid,uuid),public.repairnow_record_checkout(uuid,uuid,text,integer),
 public.repairnow_mark_checkout_paid(uuid,uuid,text) TO service_role;

CREATE OR REPLACE FUNCTION public.repairnow_client_payment_status(p_user uuid)
RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('quote_id',quote_id,'status',status,'paid_at',paid_at)),'[]'::jsonb)
  FROM public.repair_payments WHERE client_id=p_user;
$$;
REVOKE ALL ON FUNCTION public.repairnow_client_payment_status(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.repairnow_client_payment_status(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.repairnow_pending_checkout_sessions(p_user uuid)
RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('quote_id',quote_id,'session_id',stripe_session_id)),'[]'::jsonb)
  FROM (
    SELECT quote_id,stripe_session_id FROM public.repair_payments
    WHERE client_id=p_user AND status='pending'
    ORDER BY created_at DESC LIMIT 10
  ) pending;
$$;
REVOKE ALL ON FUNCTION public.repairnow_pending_checkout_sessions(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.repairnow_pending_checkout_sessions(uuid) TO service_role;