-- Job Tracker v2 migration (@bluechip/supabase)
-- Consolidates public.job_stage to 5 stages, preserves legacy round context,
-- adds per-job xp_awarded_stages tracking, and provides an atomic stage move + XP RPC.

-- ============================================================================
-- 1. Migrate public.job_stage enum (7 stages -> 5 stages) & preserve context
-- ============================================================================
DO $$
DECLARE
  v_has_legacy_stages boolean;
  v_now_iso text := to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
BEGIN
  SELECT EXISTS (
    SELECT 1
    FROM pg_enum e
    JOIN pg_type t ON t.oid = e.enumtypid
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public'
      AND t.typname = 'job_stage'
      AND e.enumlabel IN ('wishlist', 'phone_screen', 'final_round')
  )
  INTO v_has_legacy_stages;

  IF v_has_legacy_stages THEN
    -- Preserve Phone Screen / Final Round context in notes_log for cards currently in those stages
    UPDATE public.jobs
    SET notes_log = jsonb_build_array(
      jsonb_build_object(
        'at', v_now_iso,
        'text', 'Migrated from ' ||
          CASE stage::text
            WHEN 'phone_screen' THEN 'Phone Screen'
            WHEN 'final_round' THEN 'Final Round'
          END || ' into Interview'
      )
    ) || CASE WHEN jsonb_typeof(notes_log) = 'array' THEN notes_log ELSE '[]'::jsonb END
    WHERE stage::text IN ('phone_screen', 'final_round');

    -- Remap stage_history entries while preserving legacy_stage context
    UPDATE public.jobs AS j
    SET stage_history = COALESCE(
      (
        SELECT jsonb_agg(
          CASE
            WHEN (elem ->> 'stage') = 'wishlist' THEN
              elem || jsonb_build_object(
                'stage', 'saved',
                'legacy_stage', COALESCE(elem ->> 'legacy_stage', 'wishlist')
              )
            WHEN (elem ->> 'stage') IN ('phone_screen', 'final_round') THEN
              elem || jsonb_build_object(
                'stage', 'interview',
                'legacy_stage', COALESCE(elem ->> 'legacy_stage', elem ->> 'stage')
              )
            ELSE elem
          END
          ORDER BY ord
        )
        FROM jsonb_array_elements(
          CASE WHEN jsonb_typeof(j.stage_history) = 'array' THEN j.stage_history ELSE '[]'::jsonb END
        ) WITH ORDINALITY AS t(elem, ord)
      ),
      '[]'::jsonb
    )
    WHERE jsonb_typeof(j.stage_history) = 'array'
      AND EXISTS (
        SELECT 1
        FROM jsonb_array_elements(j.stage_history) AS elem
        WHERE (elem ->> 'stage') IN ('wishlist', 'phone_screen', 'final_round')
      );

    DROP TYPE IF EXISTS public.job_stage_v2;
    CREATE TYPE public.job_stage_v2 AS ENUM (
      'saved',
      'applied',
      'interview',
      'offer',
      'closed'
    );

    ALTER TABLE public.jobs ALTER COLUMN stage DROP DEFAULT;

    ALTER TABLE public.jobs
      ALTER COLUMN stage TYPE public.job_stage_v2
      USING (
        CASE stage::text
          WHEN 'wishlist' THEN 'saved'
          WHEN 'phone_screen' THEN 'interview'
          WHEN 'final_round' THEN 'interview'
          ELSE stage::text
        END
      )::public.job_stage_v2;

    ALTER TABLE public.jobs ALTER COLUMN stage SET DEFAULT 'saved'::public.job_stage_v2;

    DROP TYPE public.job_stage;
    ALTER TYPE public.job_stage_v2 RENAME TO job_stage;
  END IF;
END
$$;

-- ============================================================================
-- 2. Per-job one-time XP tracking (xp_awarded_stages) & update guard
-- ============================================================================
ALTER TABLE public.jobs
  ADD COLUMN IF NOT EXISTS xp_awarded_stages public.job_stage[] NOT NULL DEFAULT '{}'::public.job_stage[];

UPDATE public.jobs AS j
SET xp_awarded_stages = COALESCE(
  (
    SELECT ARRAY(
      SELECT DISTINCT s::public.job_stage
      FROM (
        SELECT unnest(COALESCE(j.xp_awarded_stages, '{}'::public.job_stage[]))::text AS s
        UNION ALL
        SELECT j.stage::text AS s
        UNION ALL
        SELECT (elem ->> 'stage') AS s
        FROM jsonb_array_elements(
          CASE WHEN jsonb_typeof(j.stage_history) = 'array' THEN j.stage_history ELSE '[]'::jsonb END
        ) AS elem
      ) AS stages
      WHERE s IN ('applied', 'interview', 'offer')
      ORDER BY s
    )
  ),
  '{}'::public.job_stage[]
);

CREATE OR REPLACE FUNCTION public.guard_jobs_xp_awarded_stages()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF current_user IN ('authenticated', 'anon') THEN
    IF TG_OP = 'INSERT' THEN
      NEW.xp_awarded_stages := '{}'::public.job_stage[];
    ELSE
      NEW.xp_awarded_stages := OLD.xp_awarded_stages;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_jobs_guard_xp_awarded_stages ON public.jobs;
CREATE TRIGGER trg_jobs_guard_xp_awarded_stages
  BEFORE INSERT OR UPDATE ON public.jobs
  FOR EACH ROW EXECUTE FUNCTION public.guard_jobs_xp_awarded_stages();

-- ============================================================================
-- 3. Atomic stage transition + one-time XP claim RPC (service_role only)
-- ============================================================================
DROP FUNCTION IF EXISTS public.move_job_stage_with_xp(uuid, public.job_stage);

CREATE OR REPLACE FUNCTION public.move_job_stage_with_xp(
  _user_id uuid,
  _job_id uuid,
  _next_stage public.job_stage
)
RETURNS TABLE (
  ok boolean,
  xp_awarded integer,
  new_stage public.job_stage,
  new_stage_entered_at timestamptz,
  new_stage_history jsonb,
  new_xp_awarded_stages public.job_stage[]
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_now timestamptz := now();
  v_now_iso text := to_char(v_now AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  v_cur_stage public.job_stage;
  v_cur_entered timestamptz;
  v_history jsonb;
  v_awarded_stages public.job_stage[];
  v_stage_xp integer := 0;
  v_awarded_xp integer := 0;
BEGIN
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: user ID required';
  END IF;

  IF NOT public.is_active_member(_user_id) THEN
    RAISE EXCEPTION 'Forbidden: membership is not active';
  END IF;

  SELECT
    j.stage,
    j.stage_entered_at,
    COALESCE(j.stage_history, '[]'::jsonb),
    COALESCE(j.xp_awarded_stages, '{}'::public.job_stage[])
  INTO v_cur_stage, v_cur_entered, v_history, v_awarded_stages
  FROM public.jobs AS j
  WHERE j.id = _job_id
    AND j.user_id = _user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Not found';
  END IF;

  IF v_cur_stage = _next_stage THEN
    RETURN QUERY SELECT true, 0, v_cur_stage, v_cur_entered, v_history, v_awarded_stages;
    RETURN;
  END IF;

  IF jsonb_typeof(v_history) IS DISTINCT FROM 'array' THEN
    v_history := '[]'::jsonb;
  END IF;

  v_history := v_history || jsonb_build_array(
    jsonb_build_object('stage', _next_stage::text, 'at', v_now_iso)
  );

  v_stage_xp := CASE _next_stage
    WHEN 'applied'::public.job_stage THEN 30
    WHEN 'interview'::public.job_stage THEN 50
    WHEN 'offer'::public.job_stage THEN 100
    ELSE 0
  END;

  IF v_stage_xp > 0 AND NOT (_next_stage = ANY(v_awarded_stages)) THEN
    v_awarded_stages := array_append(v_awarded_stages, _next_stage);
    v_awarded_xp := v_stage_xp;
  END IF;

  UPDATE public.jobs
  SET
    stage = _next_stage,
    stage_entered_at = v_now,
    stage_history = v_history,
    xp_awarded_stages = v_awarded_stages
  WHERE id = _job_id
    AND user_id = _user_id;

  IF v_awarded_xp > 0 THEN
    PERFORM public.award_xp(
      _user_id,
      v_awarded_xp,
      'job_stage:' || _next_stage::text,
      0
    );
  END IF;

  RETURN QUERY SELECT true, v_awarded_xp, _next_stage, v_now, v_history, v_awarded_stages;
END;
$$;

REVOKE ALL ON FUNCTION public.move_job_stage_with_xp(uuid, uuid, public.job_stage) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.move_job_stage_with_xp(uuid, uuid, public.job_stage) TO service_role;
