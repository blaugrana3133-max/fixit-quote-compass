CREATE TABLE public.repairer_appointment_settings (
  repairer_id uuid PRIMARY KEY REFERENCES public.repairer_profiles(id) ON DELETE CASCADE,
  timezone text NOT NULL DEFAULT 'Europe/Paris',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.repairer_weekly_availability (
  repairer_id uuid NOT NULL REFERENCES public.repairer_profiles(id) ON DELETE CASCADE,
  weekday smallint NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  starts_at time NOT NULL,
  ends_at time NOT NULL,
  enabled boolean NOT NULL DEFAULT false,
  PRIMARY KEY (repairer_id, weekday),
  CHECK (ends_at > starts_at)
);

CREATE TABLE public.repair_appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  intervention_id uuid NOT NULL REFERENCES public.repair_interventions(id) ON DELETE CASCADE,
  repairer_id uuid NOT NULL REFERENCES public.repairer_profiles(id) ON DELETE CASCADE,
  client_id uuid NOT NULL,
  starts_at timestamptz NOT NULL,
  duration_minutes integer NOT NULL CHECK (duration_minutes BETWEEN 15 AND 480 AND duration_minutes % 15 = 0),
  status text NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','confirmed','declined','cancelled')),
  note text NOT NULL DEFAULT '' CHECK (char_length(note) <= 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX repair_appointments_repairer_start_idx ON public.repair_appointments(repairer_id, starts_at) WHERE status IN ('requested','confirmed');
CREATE INDEX repair_appointments_intervention_idx ON public.repair_appointments(intervention_id, starts_at DESC);

REVOKE ALL ON public.repairer_appointment_settings, public.repairer_weekly_availability, public.repair_appointments FROM anon, authenticated;
GRANT ALL ON public.repairer_appointment_settings, public.repairer_weekly_availability, public.repair_appointments TO service_role;
ALTER TABLE public.repairer_appointment_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.repairer_weekly_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.repair_appointments ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.repairnow_appointment_dashboard(p_user uuid, p_intervention uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE
  v_repairer uuid;
  v_role text;
  v_timezone text := 'Europe/Paris';
  v_intervention uuid;
  v_availability jsonb;
  v_appointments jsonb;
BEGIN
  IF p_intervention IS NULL THEN
    SELECT id INTO v_repairer FROM public.repairer_profiles WHERE user_id=p_user AND verified=true;
    v_role := 'repairer';
  ELSE
    SELECT i.repairer_id, i.id INTO v_repairer, v_intervention
    FROM public.repair_interventions i
    WHERE i.id=p_intervention AND i.status IN ('assigned','accepted','in_progress');
    IF v_repairer IS NULL THEN RAISE EXCEPTION 'Intervention inaccessible'; END IF;
    IF EXISTS (SELECT 1 FROM public.repairer_profiles rp WHERE rp.id=v_repairer AND rp.user_id=p_user AND rp.verified=true) THEN
      v_role := 'repairer';
    ELSIF EXISTS (SELECT 1 FROM public.repair_interventions i WHERE i.id=p_intervention AND i.client_id=p_user) THEN
      v_role := 'client';
    ELSE
      RAISE EXCEPTION 'Intervention inaccessible';
    END IF;
  END IF;
  IF v_repairer IS NULL THEN RAISE EXCEPTION 'Espace réparateur inaccessible'; END IF;
  SELECT timezone INTO v_timezone FROM public.repairer_appointment_settings WHERE repairer_id=v_repairer;
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'weekday',weekday,'start',to_char(starts_at,'HH24:MI'),'end',to_char(ends_at,'HH24:MI'),'enabled',enabled
  ) ORDER BY weekday),'[]'::jsonb) INTO v_availability
  FROM public.repairer_weekly_availability WHERE repairer_id=v_repairer;
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'id',a.id,'interventionId',a.intervention_id,'startsAt',a.starts_at,'durationMinutes',a.duration_minutes,
    'status',a.status,'note',CASE WHEN v_role='repairer' OR a.client_id=p_user THEN a.note ELSE '' END,
    'createdAt',a.created_at
  ) ORDER BY a.starts_at),'[]'::jsonb) INTO v_appointments
  FROM public.repair_appointments a
  WHERE a.repairer_id=v_repairer
    AND (v_role='repairer' OR (a.intervention_id=p_intervention AND a.client_id=p_user));
  RETURN jsonb_build_object('role',v_role,'timezone',coalesce(v_timezone,'Europe/Paris'),'availability',v_availability,'appointments',v_appointments);
END $$;

CREATE OR REPLACE FUNCTION public.repairnow_save_appointment_availability(p_user uuid,p_timezone text,p_rows jsonb)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE
  v_repairer uuid;
  v_row jsonb;
  v_weekday integer;
  v_start time;
  v_end time;
  v_seen integer[] := ARRAY[]::integer[];
BEGIN
  SELECT id INTO v_repairer FROM public.repairer_profiles WHERE user_id=p_user AND verified=true;
  IF v_repairer IS NULL THEN RAISE EXCEPTION 'Professionnel non vérifié'; END IF;
  IF p_timezone IS NULL OR NOT EXISTS (SELECT 1 FROM pg_timezone_names WHERE name=p_timezone) THEN RAISE EXCEPTION 'Fuseau horaire invalide'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(v_repairer::text,0));
  IF jsonb_typeof(p_rows) IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Disponibilités invalides'; END IF;
  IF jsonb_array_length(p_rows)>7 THEN RAISE EXCEPTION 'Disponibilités invalides'; END IF;
  FOR v_row IN SELECT value FROM jsonb_array_elements(p_rows) LOOP
    v_weekday := (v_row->>'weekday')::integer;
    v_start := (v_row->>'start')::time;
    v_end := (v_row->>'end')::time;
    IF v_weekday<0 OR v_weekday>6 OR v_weekday=ANY(v_seen) OR v_end<=v_start THEN RAISE EXCEPTION 'Horaires invalides'; END IF;
    v_seen := array_append(v_seen,v_weekday);
  END LOOP;
  INSERT INTO public.repairer_appointment_settings(repairer_id,timezone,updated_at)
  VALUES(v_repairer,p_timezone,now())
  ON CONFLICT(repairer_id) DO UPDATE SET timezone=EXCLUDED.timezone,updated_at=now();
  DELETE FROM public.repairer_weekly_availability WHERE repairer_id=v_repairer;
  INSERT INTO public.repairer_weekly_availability(repairer_id,weekday,starts_at,ends_at,enabled)
  SELECT v_repairer,(value->>'weekday')::smallint,(value->>'start')::time,(value->>'end')::time,coalesce((value->>'enabled')::boolean,false)
  FROM jsonb_array_elements(p_rows);
  RETURN true;
END $$;

CREATE OR REPLACE FUNCTION public.repairnow_request_appointment(
  p_user uuid,p_intervention uuid,p_starts_at timestamptz,p_duration integer,p_note text DEFAULT ''
) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE
  v_repairer uuid;
  v_timezone text;
  v_local_start timestamp;
  v_local_end timestamp;
  v_day integer;
  v_window record;
  v_has_window boolean;
  v_id uuid;
BEGIN
  IF p_starts_at IS NULL OR p_starts_at<=now() THEN RAISE EXCEPTION 'Choisissez une date future'; END IF;
  IF p_duration<15 OR p_duration>480 OR p_duration%15<>0 THEN RAISE EXCEPTION 'Durée invalide'; END IF;
  IF char_length(coalesce(p_note,''))>500 THEN RAISE EXCEPTION 'Note trop longue'; END IF;
  SELECT i.repairer_id INTO v_repairer FROM public.repair_interventions i
  WHERE i.id=p_intervention AND i.client_id=p_user AND i.status IN ('assigned','accepted','in_progress');
  IF v_repairer IS NULL THEN RAISE EXCEPTION 'Intervention inaccessible'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(v_repairer::text,0));
  SELECT timezone INTO v_timezone FROM public.repairer_appointment_settings WHERE repairer_id=v_repairer;
  v_timezone := coalesce(v_timezone,'Europe/Paris');
  v_local_start := p_starts_at AT TIME ZONE v_timezone;
  v_local_end := (p_starts_at + make_interval(mins=>p_duration)) AT TIME ZONE v_timezone;
  IF v_local_start::date<>v_local_end::date THEN RAISE EXCEPTION 'Le rendez-vous doit se terminer le même jour'; END IF;
  v_day := extract(isodow FROM v_local_start)::integer-1;
  SELECT * INTO v_window FROM public.repairer_weekly_availability
  WHERE repairer_id=v_repairer AND weekday=v_day AND enabled=true;
  v_has_window := FOUND;
  IF NOT v_has_window OR v_local_start::time<v_window.starts_at OR v_local_end::time>v_window.ends_at THEN
    RAISE EXCEPTION 'Ce créneau est en dehors des disponibilités du réparateur';
  END IF;
  IF EXISTS (SELECT 1 FROM public.repair_appointments a WHERE a.repairer_id=v_repairer AND a.status IN ('requested','confirmed')
    AND p_starts_at<a.starts_at+make_interval(mins=>a.duration_minutes)
    AND p_starts_at+make_interval(mins=>p_duration)>a.starts_at) THEN
    RAISE EXCEPTION 'Ce créneau vient d’être réservé. Choisissez-en un autre';
  END IF;
  INSERT INTO public.repair_appointments(intervention_id,repairer_id,client_id,starts_at,duration_minutes,status,note)
  VALUES(p_intervention,v_repairer,p_user,p_starts_at,p_duration,'requested',trim(coalesce(p_note,''))) RETURNING id INTO v_id;
  RETURN v_id;
END $$;

CREATE OR REPLACE FUNCTION public.repairnow_manage_appointment(p_user uuid,p_appointment uuid,p_action text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE
  v_row public.repair_appointments%ROWTYPE;
  v_is_repairer boolean;
BEGIN
  SELECT * INTO v_row FROM public.repair_appointments WHERE id=p_appointment FOR UPDATE;
  IF v_row.id IS NULL THEN RETURN false; END IF;
  SELECT EXISTS(SELECT 1 FROM public.repairer_profiles WHERE id=v_row.repairer_id AND user_id=p_user AND verified=true) INTO v_is_repairer;
  IF v_is_repairer THEN
    PERFORM pg_advisory_xact_lock(hashtextextended(v_row.repairer_id::text,0));
    IF p_action='confirm' AND v_row.status='requested' THEN
      IF EXISTS (SELECT 1 FROM public.repair_appointments a WHERE a.repairer_id=v_row.repairer_id AND a.id<>v_row.id AND a.status IN ('requested','confirmed')
        AND v_row.starts_at<a.starts_at+make_interval(mins=>a.duration_minutes)
        AND v_row.starts_at+make_interval(mins=>v_row.duration_minutes)>a.starts_at) THEN
        RAISE EXCEPTION 'Ce créneau chevauche un autre rendez-vous';
      END IF;
      UPDATE public.repair_appointments SET status='confirmed',updated_at=now() WHERE id=v_row.id;
      RETURN true;
    ELSIF p_action='decline' AND v_row.status='requested' THEN
      UPDATE public.repair_appointments SET status='declined',updated_at=now() WHERE id=v_row.id;
      RETURN true;
    ELSIF p_action='cancel' AND v_row.status='confirmed' THEN
      UPDATE public.repair_appointments SET status='cancelled',updated_at=now() WHERE id=v_row.id;
      RETURN true;
    END IF;
  ELSIF p_user=v_row.client_id AND p_action='cancel' AND v_row.status IN ('requested','confirmed') AND v_row.starts_at>now() THEN
    UPDATE public.repair_appointments SET status='cancelled',updated_at=now() WHERE id=v_row.id;
    RETURN true;
  END IF;
  RETURN false;
END $$;

REVOKE ALL ON FUNCTION public.repairnow_appointment_dashboard(uuid,uuid),
 public.repairnow_save_appointment_availability(uuid,text,jsonb),
 public.repairnow_request_appointment(uuid,uuid,timestamptz,integer,text),
 public.repairnow_manage_appointment(uuid,uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.repairnow_appointment_dashboard(uuid,uuid),
 public.repairnow_save_appointment_availability(uuid,text,jsonb),
 public.repairnow_request_appointment(uuid,uuid,timestamptz,integer,text),
 public.repairnow_manage_appointment(uuid,uuid,text) TO service_role;