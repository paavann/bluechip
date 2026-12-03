-- Fair and Clear Points and Coins migration (@bluechip/supabase)
-- Adds Streak Shield & Extra Resume Check inventory on profiles, extends xp_events into
-- a unified XP + Coin ledger, adds reward_claims deduplication, enforces IST daily caps,
-- locks down award_xp to service_role, and adds atomic reward/streak/store RPCs.

-- ============================================================================
-- 1. Extend public.profiles with Coin Store inventory & update column guard
-- ============================================================================
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS streak_shields integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS extra_resume_checks integer NOT NULL DEFAULT 0;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'profiles_streak_shields_range'
      AND conrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_streak_shields_range
      CHECK (streak_shields >= 0 AND streak_shields <= 2);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'profiles_extra_resume_checks_nonneg'
      AND conrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_extra_resume_checks_nonneg
      CHECK (extra_resume_checks >= 0);
  END IF;
END
$$;

CREATE OR REPLACE FUNCTION public.guard_profile_privileged_columns()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF current_user IN ('authenticated', 'anon') THEN
    NEW.xp := OLD.xp;
    NEW.level := OLD.level;
    NEW.coins := OLD.coins;
    NEW.streak_days := OLD.streak_days;
    NEW.cpi_score := OLD.cpi_score;
    NEW.tier := OLD.tier;
    NEW.onboarding_completed := OLD.onboarding_completed;
    NEW.last_active_date := OLD.last_active_date;
    NEW.streak_shields := OLD.streak_shields;
    NEW.extra_resume_checks := OLD.extra_resume_checks;
  END IF;
  RETURN NEW;
END;
$$;

-- ============================================================================
-- 2. Extend public.xp_events into unified XP & Coin Transaction History ledger
-- ============================================================================
ALTER TABLE public.xp_events
  ADD COLUMN IF NOT EXISTS coins_delta integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS event_kind text NOT NULL DEFAULT 'earn',
  ADD COLUMN IF NOT EXISTS reason text,
  ADD COLUMN IF NOT EXISTS ist_date date NOT NULL DEFAULT ((now() AT TIME ZONE 'Asia/Kolkata')::date);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'xp_events_event_kind_check'
      AND conrelid = 'public.xp_events'::regclass
  ) THEN
    ALTER TABLE public.xp_events
      ADD CONSTRAINT xp_events_event_kind_check
      CHECK (event_kind IN ('earn', 'spend', 'shield', 'admin', 'legacy'));
  END IF;
END
$$;

UPDATE public.xp_events
SET
  event_kind = 'legacy',
  ist_date = (created_at AT TIME ZONE 'Asia/Kolkata')::date
WHERE reason IS NULL
  AND event_kind = 'earn'
  AND coins_delta = 0;

CREATE INDEX IF NOT EXISTS idx_xp_events_user_ist_kind
  ON public.xp_events (user_id, ist_date, event_kind);

-- ============================================================================
-- 3. Deduplication & cadence table (public.reward_claims)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.reward_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action_type text NOT NULL CHECK (action_type IN ('career_proof', 'job_stage', 'weekly_review', 'pillar_check')),
  claim_key text,
  ist_date date NOT NULL DEFAULT ((now() AT TIME ZONE 'Asia/Kolkata')::date),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS reward_claims_user_claim_key_uidx
  ON public.reward_claims (user_id, claim_key)
  WHERE claim_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_reward_claims_user_action_date
  ON public.reward_claims (user_id, action_type, ist_date);

ALTER TABLE public.reward_claims ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "reward_claims_select_own" ON public.reward_claims;
CREATE POLICY "reward_claims_select_own"
  ON public.reward_claims FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id AND public.is_active_member((select auth.uid())));

-- ============================================================================
-- 4. Lock down legacy public.award_xp RPC to service_role only
-- ============================================================================
REVOKE ALL ON FUNCTION public.award_xp(uuid, integer, text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.award_xp(uuid, integer, text, integer) TO service_role;

-- ============================================================================
-- 5. Daily IST login streak & automatic Streak Shield protection RPC
-- ============================================================================
CREATE OR REPLACE FUNCTION public.touch_daily_streak(
  _user_id uuid
)
RETURNS TABLE (
  streak_days integer,
  last_active_date date,
  streak_shields integer,
  shield_used boolean,
  prev_streak integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_today_ist date := (now() AT TIME ZONE 'Asia/Kolkata')::date;
  v_cur_streak integer;
  v_last_active date;
  v_cur_shields integer;
  v_next_streak integer;
  v_next_shields integer;
  v_shield_used boolean := false;
BEGIN
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: user ID required';
  END IF;

  IF NOT public.is_active_member(_user_id) THEN
    RAISE EXCEPTION 'Forbidden: membership is not active';
  END IF;

  INSERT INTO public.profiles (id)
  VALUES (_user_id)
  ON CONFLICT (id) DO NOTHING;

  SELECT p.streak_days, p.last_active_date, p.streak_shields
  INTO v_cur_streak, v_last_active, v_cur_shields
  FROM public.profiles AS p
  WHERE p.id = _user_id
  FOR UPDATE;

  v_cur_streak := COALESCE(v_cur_streak, 0);
  v_cur_shields := COALESCE(v_cur_shields, 0);

  IF v_last_active = v_today_ist THEN
    RETURN QUERY SELECT
      GREATEST(1, v_cur_streak),
      v_today_ist,
      v_cur_shields,
      false,
      v_cur_streak;
    RETURN;
  END IF;

  IF v_last_active = (v_today_ist - 1) THEN
    v_next_streak := v_cur_streak + 1;
    v_next_shields := v_cur_shields;
  ELSIF v_last_active = (v_today_ist - 2) AND v_cur_shields > 0 AND v_cur_streak >= 1 THEN
    v_next_shields := v_cur_shields - 1;
    v_next_streak := v_cur_streak + 1;
    v_shield_used := true;
  ELSE
    v_next_streak := 1;
    v_next_shields := v_cur_shields;
  END IF;

  UPDATE public.profiles
  SET
    streak_days = v_next_streak,
    last_active_date = v_today_ist,
    streak_shields = v_next_shields,
    updated_at = now()
  WHERE id = _user_id;

  IF v_shield_used THEN
    INSERT INTO public.xp_events (
      user_id,
      amount,
      coins_delta,
      event_kind,
      source,
      reason,
      ist_date
    )
    VALUES (
      _user_id,
      0,
      0,
      'shield',
      'streak_shield:used',
      'Streak Shield protected your ' || v_cur_streak::text || '-day streak',
      v_today_ist
    );
  END IF;

  RETURN QUERY SELECT v_next_streak, v_today_ist, v_next_shields, v_shield_used, v_cur_streak;
END;
$$;

REVOKE ALL ON FUNCTION public.touch_daily_streak(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.touch_daily_streak(uuid) TO service_role;

-- ============================================================================
-- 6. Atomic Reward Granting & IST Daily Cap Enforcement RPC
-- ============================================================================
CREATE OR REPLACE FUNCTION public.grant_career_reward(
  _user_id uuid,
  _action_type text,
  _requested_xp integer,
  _requested_coins integer,
  _claim_key text DEFAULT NULL,
  _source text DEFAULT NULL,
  _reason text DEFAULT NULL
)
RETURNS TABLE (
  ok boolean,
  awarded_xp integer,
  awarded_coins integer,
  xp_capped boolean,
  coins_capped boolean,
  daily_cap_reached boolean,
  daily_xp_used integer,
  daily_coins_used integer,
  already_claimed boolean,
  action_limit_reached boolean,
  new_xp integer,
  new_level integer,
  new_coins integer,
  new_streak integer,
  shield_used boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_today_ist date := (now() AT TIME ZONE 'Asia/Kolkata')::date;
  v_xp_cap constant integer := 250;
  v_coin_cap constant integer := 50;
  v_proof_daily_limit constant integer := 3;
  v_cur_xp integer;
  v_cur_level integer;
  v_cur_coins integer;
  v_new_streak integer;
  v_shield_used boolean := false;
  v_earned_xp_today integer := 0;
  v_earned_coins_today integer := 0;
  v_proofs_today integer := 0;
  v_req_xp integer := GREATEST(0, COALESCE(_requested_xp, 0));
  v_req_coins integer := GREATEST(0, COALESCE(_requested_coins, 0));
  v_xp_room integer;
  v_coin_room integer;
  v_award_xp integer := 0;
  v_award_coins integer := 0;
  v_xp_capped boolean := false;
  v_coins_capped boolean := false;
  v_cap_reached boolean := false;
  v_next_xp integer;
  v_next_level integer;
  v_next_coins integer;
  v_clean_claim text := NULLIF(btrim(COALESCE(_claim_key, '')), '');
BEGIN
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: user ID required';
  END IF;

  IF _action_type NOT IN ('career_proof', 'job_stage', 'weekly_review', 'pillar_check') THEN
    RAISE EXCEPTION 'Invalid reward action_type: %', _action_type;
  END IF;

  IF NOT public.is_active_member(_user_id) THEN
    RAISE EXCEPTION 'Forbidden: membership is not active';
  END IF;

  SELECT t.streak_days, t.shield_used
  INTO v_new_streak, v_shield_used
  FROM public.touch_daily_streak(_user_id) AS t;

  SELECT p.xp, p.level, p.coins, p.streak_days
  INTO v_cur_xp, v_cur_level, v_cur_coins, v_new_streak
  FROM public.profiles AS p
  WHERE p.id = _user_id
  FOR UPDATE;

  v_cur_xp := COALESCE(v_cur_xp, 0);
  v_cur_level := COALESCE(v_cur_level, 1);
  v_cur_coins := COALESCE(v_cur_coins, 0);

  SELECT
    COALESCE(SUM(e.amount), 0)::integer,
    COALESCE(SUM(e.coins_delta), 0)::integer
  INTO v_earned_xp_today, v_earned_coins_today
  FROM public.xp_events AS e
  WHERE e.user_id = _user_id
    AND e.ist_date = v_today_ist
    AND e.event_kind = 'earn';

  IF v_clean_claim IS NOT NULL AND EXISTS (
    SELECT 1
    FROM public.reward_claims AS rc
    WHERE rc.user_id = _user_id
      AND rc.claim_key = v_clean_claim
  ) THEN
    RETURN QUERY SELECT
      true,
      0,
      0,
      v_earned_xp_today >= v_xp_cap,
      v_earned_coins_today >= v_coin_cap,
      v_earned_xp_today >= v_xp_cap AND v_earned_coins_today >= v_coin_cap,
      v_earned_xp_today,
      v_earned_coins_today,
      true,
      false,
      v_cur_xp,
      v_cur_level,
      v_cur_coins,
      v_new_streak,
      v_shield_used;
    RETURN;
  END IF;

  IF _action_type = 'career_proof' THEN
    SELECT count(*)::integer
    INTO v_proofs_today
    FROM public.reward_claims AS rc
    WHERE rc.user_id = _user_id
      AND rc.action_type = 'career_proof'
      AND rc.ist_date = v_today_ist;

    IF v_proofs_today >= v_proof_daily_limit THEN
      RETURN QUERY SELECT
        true,
        0,
        0,
        v_earned_xp_today >= v_xp_cap,
        v_earned_coins_today >= v_coin_cap,
        v_earned_xp_today >= v_xp_cap AND v_earned_coins_today >= v_coin_cap,
        v_earned_xp_today,
        v_earned_coins_today,
        false,
        true,
        v_cur_xp,
        v_cur_level,
        v_cur_coins,
        v_new_streak,
        v_shield_used;
      RETURN;
    END IF;
  END IF;

  INSERT INTO public.reward_claims (user_id, action_type, claim_key, ist_date)
  VALUES (_user_id, _action_type, v_clean_claim, v_today_ist)
  ON CONFLICT DO NOTHING;

  v_xp_room := GREATEST(0, v_xp_cap - v_earned_xp_today);
  v_coin_room := GREATEST(0, v_coin_cap - v_earned_coins_today);

  v_award_xp := LEAST(v_req_xp, v_xp_room);
  v_award_coins := LEAST(v_req_coins, v_coin_room);

  v_next_xp := v_cur_xp + v_award_xp;
  v_next_coins := v_cur_coins + v_award_coins;
  v_next_level := GREATEST(1, 1 + (v_next_xp / 500));

  v_earned_xp_today := v_earned_xp_today + v_award_xp;
  v_earned_coins_today := v_earned_coins_today + v_award_coins;

  v_xp_capped := (v_req_xp > 0 AND v_award_xp < v_req_xp) OR v_earned_xp_today >= v_xp_cap;
  v_coins_capped := (v_req_coins > 0 AND v_award_coins < v_req_coins) OR v_earned_coins_today >= v_coin_cap;
  v_cap_reached := (v_req_xp > 0 AND v_award_xp < v_req_xp)
    OR (v_req_coins > 0 AND v_award_coins < v_req_coins)
    OR (v_earned_xp_today >= v_xp_cap AND v_earned_coins_today >= v_coin_cap);

  IF v_award_xp > 0 OR v_award_coins > 0 THEN
    UPDATE public.profiles
    SET
      xp = v_next_xp,
      level = v_next_level,
      coins = v_next_coins,
      updated_at = now()
    WHERE id = _user_id;

    INSERT INTO public.xp_events (
      user_id,
      amount,
      coins_delta,
      event_kind,
      source,
      reason,
      ist_date
    )
    VALUES (
      _user_id,
      v_award_xp,
      v_award_coins,
      'earn',
      COALESCE(NULLIF(btrim(_source), ''), _action_type),
      COALESCE(NULLIF(btrim(_reason), ''), _action_type),
      v_today_ist
    );
  END IF;

  RETURN QUERY SELECT
    true,
    v_award_xp,
    v_award_coins,
    v_xp_capped,
    v_coins_capped,
    v_cap_reached,
    v_earned_xp_today,
    v_earned_coins_today,
    false,
    false,
    v_next_xp,
    v_next_level,
    v_next_coins,
    v_new_streak,
    v_shield_used;
END;
$$;

REVOKE ALL ON FUNCTION public.grant_career_reward(uuid, text, integer, integer, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.grant_career_reward(uuid, text, integer, integer, text, text, text) TO service_role;

-- ============================================================================
-- 7. Coin Store purchase & Extra Resume Check entitlement RPCs
-- ============================================================================
CREATE OR REPLACE FUNCTION public.purchase_store_item(
  _user_id uuid,
  _item_slug text
)
RETURNS TABLE (
  ok boolean,
  item_slug text,
  coins_spent integer,
  new_coins integer,
  streak_shields integer,
  extra_resume_checks integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_today_ist date := (now() AT TIME ZONE 'Asia/Kolkata')::date;
  v_cost integer;
  v_reason text;
  v_cur_coins integer;
  v_cur_shields integer;
  v_cur_checks integer;
  v_next_coins integer;
  v_next_shields integer;
  v_next_checks integer;
BEGIN
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: user ID required';
  END IF;

  IF NOT public.is_active_member(_user_id) THEN
    RAISE EXCEPTION 'Forbidden: membership is not active';
  END IF;

  IF _item_slug = 'extra_resume_check' THEN
    v_cost := 50;
    v_reason := 'Coin Store: Extra Resume Check';
  ELSIF _item_slug = 'streak_shield' THEN
    v_cost := 75;
    v_reason := 'Coin Store: Streak Shield';
  ELSE
    RAISE EXCEPTION 'Unknown Coin Store item: %', COALESCE(_item_slug, '');
  END IF;

  SELECT p.coins, p.streak_shields, p.extra_resume_checks
  INTO v_cur_coins, v_cur_shields, v_cur_checks
  FROM public.profiles AS p
  WHERE p.id = _user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Profile not found';
  END IF;

  v_cur_coins := COALESCE(v_cur_coins, 0);
  v_cur_shields := COALESCE(v_cur_shields, 0);
  v_cur_checks := COALESCE(v_cur_checks, 0);

  IF _item_slug = 'streak_shield' AND v_cur_shields >= 2 THEN
    RAISE EXCEPTION 'Maximum Streak Shield reserve (2) already held.';
  END IF;

  IF v_cur_coins < v_cost THEN
    RAISE EXCEPTION 'Insufficient Career Coins (% required, % available).', v_cost, v_cur_coins;
  END IF;

  v_next_coins := v_cur_coins - v_cost;
  v_next_shields := CASE WHEN _item_slug = 'streak_shield' THEN v_cur_shields + 1 ELSE v_cur_shields END;
  v_next_checks := CASE WHEN _item_slug = 'extra_resume_check' THEN v_cur_checks + 1 ELSE v_cur_checks END;

  UPDATE public.profiles
  SET
    coins = v_next_coins,
    streak_shields = v_next_shields,
    extra_resume_checks = v_next_checks,
    updated_at = now()
  WHERE id = _user_id;

  INSERT INTO public.xp_events (
    user_id,
    amount,
    coins_delta,
    event_kind,
    source,
    reason,
    ist_date
  )
  VALUES (
    _user_id,
    0,
    -v_cost,
    'spend',
    'store:' || _item_slug,
    v_reason,
    v_today_ist
  );

  RETURN QUERY SELECT true, _item_slug, v_cost, v_next_coins, v_next_shields, v_next_checks;
END;
$$;

REVOKE ALL ON FUNCTION public.purchase_store_item(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purchase_store_item(uuid, text) TO service_role;

CREATE OR REPLACE FUNCTION public.consume_extra_resume_check(
  _user_id uuid
)
RETURNS TABLE (
  consumed boolean,
  remaining_credits integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_remaining integer;
BEGIN
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: user ID required';
  END IF;

  IF NOT public.is_active_member(_user_id) THEN
    RAISE EXCEPTION 'Forbidden: membership is not active';
  END IF;

  UPDATE public.profiles
  SET
    extra_resume_checks = extra_resume_checks - 1,
    updated_at = now()
  WHERE id = _user_id
    AND extra_resume_checks > 0
  RETURNING extra_resume_checks
  INTO v_remaining;

  IF FOUND THEN
    RETURN QUERY SELECT true, v_remaining;
    RETURN;
  END IF;

  SELECT COALESCE(p.extra_resume_checks, 0)
  INTO v_remaining
  FROM public.profiles AS p
  WHERE p.id = _user_id;

  RETURN QUERY SELECT false, COALESCE(v_remaining, 0);
END;
$$;

REVOKE ALL ON FUNCTION public.consume_extra_resume_check(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_extra_resume_check(uuid) TO service_role;

-- ============================================================================
-- 8. Update move_job_stage_with_xp to award Coins & enforce IST daily caps
-- ============================================================================
DROP FUNCTION IF EXISTS public.move_job_stage_with_xp(uuid, uuid, public.job_stage);

CREATE OR REPLACE FUNCTION public.move_job_stage_with_xp(
  _user_id uuid,
  _job_id uuid,
  _next_stage public.job_stage
)
RETURNS TABLE (
  ok boolean,
  xp_awarded integer,
  coins_awarded integer,
  daily_cap_reached boolean,
  daily_xp_used integer,
  daily_coins_used integer,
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
  v_today_ist date := (v_now AT TIME ZONE 'Asia/Kolkata')::date;
  v_cur_stage public.job_stage;
  v_cur_entered timestamptz;
  v_history jsonb;
  v_awarded_stages public.job_stage[];
  v_company text;
  v_role text;
  v_stage_xp integer := 0;
  v_stage_coins integer := 0;
  v_awarded_xp integer := 0;
  v_awarded_coins integer := 0;
  v_cap_reached boolean := false;
  v_daily_xp integer := 0;
  v_daily_coins integer := 0;
  v_stage_label text;
BEGIN
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: user ID required';
  END IF;

  IF NOT public.is_active_member(_user_id) THEN
    RAISE EXCEPTION 'Forbidden: membership is not active';
  END IF;

  -- Lock profile before job row consistently to prevent lock-order deadlocks.
  PERFORM 1 FROM public.profiles AS p WHERE p.id = _user_id FOR UPDATE;

  SELECT
    j.stage,
    j.stage_entered_at,
    COALESCE(j.stage_history, '[]'::jsonb),
    COALESCE(j.xp_awarded_stages, '{}'::public.job_stage[]),
    j.company,
    j.role
  INTO v_cur_stage, v_cur_entered, v_history, v_awarded_stages, v_company, v_role
  FROM public.jobs AS j
  WHERE j.id = _job_id
    AND j.user_id = _user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Not found';
  END IF;

  SELECT
    COALESCE(SUM(e.amount), 0)::integer,
    COALESCE(SUM(e.coins_delta), 0)::integer
  INTO v_daily_xp, v_daily_coins
  FROM public.xp_events AS e
  WHERE e.user_id = _user_id
    AND e.ist_date = v_today_ist
    AND e.event_kind = 'earn';

  IF v_cur_stage = _next_stage THEN
    RETURN QUERY SELECT
      true,
      0,
      0,
      v_daily_xp >= 250 AND v_daily_coins >= 50,
      v_daily_xp,
      v_daily_coins,
      v_cur_stage,
      v_cur_entered,
      v_history,
      v_awarded_stages;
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

  v_stage_coins := CASE _next_stage
    WHEN 'applied'::public.job_stage THEN 5
    WHEN 'interview'::public.job_stage THEN 10
    WHEN 'offer'::public.job_stage THEN 25
    ELSE 0
  END;

  IF v_stage_xp > 0 AND NOT (_next_stage = ANY(v_awarded_stages)) THEN
    v_awarded_stages := array_append(v_awarded_stages, _next_stage);

    v_stage_label := CASE _next_stage
      WHEN 'applied'::public.job_stage THEN 'Job Applied'
      WHEN 'interview'::public.job_stage THEN 'Reached Interview'
      WHEN 'offer'::public.job_stage THEN 'Job Offer Received'
      ELSE 'Job Stage'
    END;

    SELECT
      r.awarded_xp,
      r.awarded_coins,
      r.daily_cap_reached,
      r.daily_xp_used,
      r.daily_coins_used
    INTO
      v_awarded_xp,
      v_awarded_coins,
      v_cap_reached,
      v_daily_xp,
      v_daily_coins
    FROM public.grant_career_reward(
      _user_id,
      'job_stage',
      v_stage_xp,
      v_stage_coins,
      'job_stage:' || _job_id::text || ':' || _next_stage::text,
      'job_stage:' || _next_stage::text,
      v_stage_label || ': ' || COALESCE(v_company, '') || ' — ' || COALESCE(v_role, '')
    ) AS r;
  END IF;

  UPDATE public.jobs
  SET
    stage = _next_stage,
    stage_entered_at = v_now,
    stage_history = v_history,
    xp_awarded_stages = v_awarded_stages
  WHERE id = _job_id
    AND user_id = _user_id;

  RETURN QUERY SELECT
    true,
    v_awarded_xp,
    v_awarded_coins,
    v_cap_reached,
    v_daily_xp,
    v_daily_coins,
    _next_stage,
    v_now,
    v_history,
    v_awarded_stages;
END;
$$;

REVOKE ALL ON FUNCTION public.move_job_stage_with_xp(uuid, uuid, public.job_stage) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.move_job_stage_with_xp(uuid, uuid, public.job_stage) TO service_role;
