-- Masterclass landing registrations & advertising consent audit tables
-- Used by @bluechip/bluechip registration flow and admin submissions portal.

CREATE TABLE IF NOT EXISTS public.masterclass_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  current_level text NOT NULL,
  experience text NOT NULL,
  compensation text NOT NULL,
  motivation text NOT NULL,
  timeline text NOT NULL,
  session_at timestamptz NOT NULL,
  attribution jsonb NOT NULL DEFAULT '{}'::jsonb,
  request_hash text NOT NULL
);

CREATE INDEX IF NOT EXISTS masterclass_registrations_request_hash_created_at_idx
  ON public.masterclass_registrations (request_hash, created_at DESC);

CREATE INDEX IF NOT EXISTS masterclass_registrations_created_at_idx
  ON public.masterclass_registrations (created_at DESC);

ALTER TABLE public.masterclass_registrations ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.masterclass_registrations FROM PUBLIC, anon;
GRANT SELECT ON TABLE public.masterclass_registrations TO authenticated;
GRANT ALL ON TABLE public.masterclass_registrations TO service_role;

DROP POLICY IF EXISTS "masterclass_registrations_admin_select" ON public.masterclass_registrations;
CREATE POLICY "masterclass_registrations_admin_select"
  ON public.masterclass_registrations
  FOR SELECT
  TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

CREATE TABLE IF NOT EXISTS public.advertising_consents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recorded_at timestamptz NOT NULL DEFAULT now(),
  visitor_id text NOT NULL,
  choice text NOT NULL,
  notice_text text NOT NULL,
  notice_version text NOT NULL
);

ALTER TABLE public.advertising_consents ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.advertising_consents FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.advertising_consents TO service_role;

CREATE OR REPLACE FUNCTION public.submit_masterclass_registration(
  p_data jsonb,
  p_hash text,
  p_session_at timestamptz
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_submission_id uuid;
  v_recent_count integer;
BEGIN
  v_submission_id := (p_data->>'submissionId')::uuid;

  -- Serialize concurrent submissions from the same IP hash so the hourly limit is atomic.
  PERFORM pg_advisory_xact_lock(hashtext(p_hash));

  -- Idempotent retry guard: if this submissionId was already saved (e.g. ZapTick retried),
  -- allow completion without consuming another rate-limit slot.
  IF EXISTS (
    SELECT 1
    FROM public.masterclass_registrations
    WHERE id = v_submission_id
  ) THEN
    RETURN true;
  END IF;

  SELECT count(*)::integer
  INTO v_recent_count
  FROM public.masterclass_registrations
  WHERE request_hash = p_hash
    AND created_at > now() - interval '1 hour';

  IF v_recent_count >= 5 THEN
    RETURN false;
  END IF;

  INSERT INTO public.masterclass_registrations (
    id,
    name,
    email,
    phone,
    current_level,
    experience,
    compensation,
    motivation,
    timeline,
    session_at,
    attribution,
    request_hash
  )
  VALUES (
    v_submission_id,
    p_data->>'name',
    p_data->>'email',
    p_data->>'phone',
    p_data->>'currentLevel',
    p_data->>'experience',
    p_data->>'compensation',
    p_data->>'motivation',
    p_data->>'timeline',
    p_session_at,
    COALESCE(p_data->'attribution', '{}'::jsonb),
    p_hash
  );

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_masterclass_registration(jsonb, text, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_masterclass_registration(jsonb, text, timestamptz) TO service_role;
