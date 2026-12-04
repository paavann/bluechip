-- Fix PL/pgSQL RETURNS TABLE OUT-variable vs table-column ambiguity (42702 on ist_date)
-- across get_resume_check_quota, reserve_resume_check_slot, and finalize_resume_check_slot.

CREATE OR REPLACE FUNCTION public.get_resume_check_quota(
  _user_id uuid
)
RETURNS TABLE (
  ist_date date,
  free_used integer,
  free_remaining integer,
  extra_credits integer,
  coins integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
#variable_conflict use_column
DECLARE
  v_today_ist date := (now() AT TIME ZONE 'Asia/Kolkata')::date;
  v_free_used integer := 0;
  v_extra_credits integer := 0;
  v_coins integer := 0;
BEGIN
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: user ID required';
  END IF;

  IF NOT public.is_active_member(_user_id) THEN
    RAISE EXCEPTION 'Forbidden: membership is not active';
  END IF;

  SELECT
    COALESCE(p.extra_resume_checks, 0),
    COALESCE(p.coins, 0)
  INTO v_extra_credits, v_coins
  FROM public.profiles AS p
  WHERE p.id = _user_id;

  SELECT COALESCE(u.free_checks_used, 0)
  INTO v_free_used
  FROM public.resume_check_usage AS u
  WHERE u.user_id = _user_id
    AND u.ist_date = v_today_ist;

  v_free_used := COALESCE(v_free_used, 0);
  v_extra_credits := COALESCE(v_extra_credits, 0);
  v_coins := COALESCE(v_coins, 0);

  RETURN QUERY SELECT
    v_today_ist,
    v_free_used,
    GREATEST(0, 2 - v_free_used),
    v_extra_credits,
    v_coins;
END;
$$;

REVOKE ALL ON FUNCTION public.get_resume_check_quota(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_resume_check_quota(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.reserve_resume_check_slot(
  _user_id uuid,
  _allow_coin_spend boolean DEFAULT false
)
RETURNS TABLE (
  allowed boolean,
  slot_kind text,
  reason text,
  ist_date date,
  free_used integer,
  free_remaining integer,
  extra_credits integer,
  coins integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
#variable_conflict use_column
DECLARE
  v_today_ist date := (now() AT TIME ZONE 'Asia/Kolkata')::date;
  v_free_limit constant integer := 2;
  v_coin_cost constant integer := 50;
  v_coins integer := 0;
  v_extra_credits integer := 0;
  v_free_used integer := 0;
BEGIN
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: user ID required';
  END IF;

  IF NOT public.is_active_member(_user_id) THEN
    RAISE EXCEPTION 'Forbidden: membership is not active';
  END IF;

  INSERT INTO public.profiles (id)
  VALUES (_user_id)
  ON CONFLICT ON CONSTRAINT profiles_pkey DO NOTHING;

  -- Consistent lock ordering: always lock profiles before resume_check_usage.
  SELECT
    COALESCE(p.coins, 0),
    COALESCE(p.extra_resume_checks, 0)
  INTO v_coins, v_extra_credits
  FROM public.profiles AS p
  WHERE p.id = _user_id
  FOR UPDATE;

  INSERT INTO public.resume_check_usage (user_id, ist_date, free_checks_used)
  VALUES (_user_id, v_today_ist, 0)
  ON CONFLICT ON CONSTRAINT resume_check_usage_pkey DO NOTHING;

  SELECT u.free_checks_used
  INTO v_free_used
  FROM public.resume_check_usage AS u
  WHERE u.user_id = _user_id
    AND u.ist_date = v_today_ist
  FOR UPDATE;

  v_free_used := COALESCE(v_free_used, 0);

  IF v_free_used < v_free_limit THEN
    v_free_used := v_free_used + 1;
    UPDATE public.resume_check_usage AS u
    SET free_checks_used = v_free_used
    WHERE u.user_id = _user_id
      AND u.ist_date = v_today_ist;

    RETURN QUERY SELECT
      true,
      'free'::text,
      NULL::text,
      v_today_ist,
      v_free_used,
      GREATEST(0, v_free_limit - v_free_used),
      v_extra_credits,
      v_coins;
    RETURN;
  END IF;

  IF v_extra_credits > 0 THEN
    v_extra_credits := v_extra_credits - 1;
    UPDATE public.profiles AS p
    SET
      extra_resume_checks = v_extra_credits,
      updated_at = now()
    WHERE p.id = _user_id;

    RETURN QUERY SELECT
      true,
      'extra_credit'::text,
      NULL::text,
      v_today_ist,
      v_free_used,
      0,
      v_extra_credits,
      v_coins;
    RETURN;
  END IF;

  IF COALESCE(_allow_coin_spend, false) AND v_coins >= v_coin_cost THEN
    v_coins := v_coins - v_coin_cost;
    UPDATE public.profiles AS p
    SET
      coins = v_coins,
      updated_at = now()
    WHERE p.id = _user_id;

    RETURN QUERY SELECT
      true,
      'coin_spend'::text,
      NULL::text,
      v_today_ist,
      v_free_used,
      0,
      v_extra_credits,
      v_coins;
    RETURN;
  END IF;

  RETURN QUERY SELECT
    false,
    NULL::text,
    CASE WHEN v_coins >= v_coin_cost THEN 'coins_required' ELSE 'insufficient_coins' END,
    v_today_ist,
    v_free_used,
    0,
    v_extra_credits,
    v_coins;
END;
$$;

REVOKE ALL ON FUNCTION public.reserve_resume_check_slot(uuid, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_resume_check_slot(uuid, boolean) TO service_role;

CREATE OR REPLACE FUNCTION public.finalize_resume_check_slot(
  _user_id uuid,
  _slot_kind text,
  _ist_date date,
  _succeeded boolean
)
RETURNS TABLE (
  ok boolean,
  ist_date date,
  free_used integer,
  free_remaining integer,
  extra_credits integer,
  coins integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
#variable_conflict use_column
DECLARE
  v_today_ist date := (now() AT TIME ZONE 'Asia/Kolkata')::date;
  v_free_limit constant integer := 2;
  v_coin_cost constant integer := 50;
  v_coins integer := 0;
  v_extra_credits integer := 0;
  v_free_used integer := 0;
BEGIN
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: user ID required';
  END IF;

  IF _ist_date IS NULL THEN
    RAISE EXCEPTION 'ist_date is required';
  END IF;

  IF _slot_kind NOT IN ('free', 'extra_credit', 'coin_spend') THEN
    RAISE EXCEPTION 'Invalid resume check slot_kind: %', COALESCE(_slot_kind, '');
  END IF;

  -- Consistent lock ordering: profiles before resume_check_usage.
  SELECT
    COALESCE(p.coins, 0),
    COALESCE(p.extra_resume_checks, 0)
  INTO v_coins, v_extra_credits
  FROM public.profiles AS p
  WHERE p.id = _user_id
  FOR UPDATE;

  IF COALESCE(_succeeded, false) THEN
    IF _slot_kind = 'coin_spend' THEN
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
        -v_coin_cost,
        'spend',
        'store:extra_resume_check',
        'Resume Studio: Extra Check',
        _ist_date
      );
    END IF;
  ELSE
    IF _slot_kind = 'free' THEN
      UPDATE public.resume_check_usage AS u
      SET free_checks_used = GREATEST(0, u.free_checks_used - 1)
      WHERE u.user_id = _user_id
        AND u.ist_date = _ist_date;
    ELSIF _slot_kind = 'extra_credit' THEN
      v_extra_credits := v_extra_credits + 1;
      UPDATE public.profiles AS p
      SET
        extra_resume_checks = v_extra_credits,
        updated_at = now()
      WHERE p.id = _user_id;
    ELSIF _slot_kind = 'coin_spend' THEN
      v_coins := v_coins + v_coin_cost;
      UPDATE public.profiles AS p
      SET
        coins = v_coins,
        updated_at = now()
      WHERE p.id = _user_id;
    END IF;
  END IF;

  SELECT COALESCE(u.free_checks_used, 0)
  INTO v_free_used
  FROM public.resume_check_usage AS u
  WHERE u.user_id = _user_id
    AND u.ist_date = v_today_ist;

  v_free_used := COALESCE(v_free_used, 0);

  RETURN QUERY SELECT
    true,
    v_today_ist,
    v_free_used,
    GREATEST(0, v_free_limit - v_free_used),
    v_extra_credits,
    v_coins;
END;
$$;

REVOKE ALL ON FUNCTION public.finalize_resume_check_slot(uuid, text, date, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.finalize_resume_check_slot(uuid, text, date, boolean) TO service_role;
