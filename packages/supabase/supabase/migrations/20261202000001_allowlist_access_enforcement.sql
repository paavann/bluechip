-- Approved Member Allowlist, Immediate Access Lockout & Admin Bootstrap
-- Change: member-allowlist-otp-admin

-- ============================================================================
-- 1. Membership Status Enum & Approved Members Table
-- ============================================================================
DO $$ BEGIN
  CREATE TYPE public.membership_status AS ENUM ('active', 'paused', 'expired');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS public.approved_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  display_name text,
  status public.membership_status NOT NULL DEFAULT 'active',
  expires_at timestamptz,
  note text NOT NULL DEFAULT '',
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT approved_members_email_normalized CHECK (email = lower(btrim(email)) AND email <> '')
);

CREATE UNIQUE INDEX IF NOT EXISTS approved_members_email_key ON public.approved_members (email);
CREATE INDEX IF NOT EXISTS idx_approved_members_user_id ON public.approved_members (user_id);
CREATE INDEX IF NOT EXISTS idx_approved_members_status ON public.approved_members (status, expires_at);

CREATE OR REPLACE FUNCTION public.prepare_approved_member_row()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.email := lower(btrim(COALESCE(NEW.email, '')));
  NEW.note := COALESCE(btrim(NEW.note), '');
  IF NEW.display_name IS NOT NULL THEN
    NEW.display_name := NULLIF(btrim(NEW.display_name), '');
  END IF;

  IF NEW.user_id IS NULL AND NEW.email <> '' THEN
    SELECT au.id
    INTO NEW.user_id
    FROM auth.users au
    WHERE lower(btrim(COALESCE(au.email, ''))) = NEW.email
    LIMIT 1;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_approved_members_prepare ON public.approved_members;
CREATE TRIGGER trg_approved_members_prepare
  BEFORE INSERT OR UPDATE ON public.approved_members
  FOR EACH ROW EXECUTE FUNCTION public.prepare_approved_member_row();

DROP TRIGGER IF EXISTS trg_approved_members_updated_at ON public.approved_members;
CREATE TRIGGER trg_approved_members_updated_at
  BEFORE UPDATE ON public.approved_members
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 2. Active Member Helper & Signup Provisioning Trigger
-- ============================================================================
CREATE OR REPLACE FUNCTION public.is_active_member(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    _user_id IS NOT NULL
    AND (
      public.has_role(_user_id, 'admin')
      OR EXISTS (
        SELECT 1
        FROM public.approved_members am
        LEFT JOIN auth.users au ON au.id = _user_id
        WHERE (
          am.user_id = _user_id
          OR (au.email IS NOT NULL AND am.email = lower(btrim(au.email)))
        )
          AND am.status = 'active'
          AND (am.expires_at IS NULL OR am.expires_at > now())
      )
    );
$$;

REVOKE ALL ON FUNCTION public.is_active_member(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_active_member(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.lookup_auth_user_id_by_email(_email text)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id
  FROM auth.users
  WHERE lower(btrim(COALESCE(email, ''))) = lower(btrim(COALESCE(_email, '')))
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.lookup_auth_user_id_by_email(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.lookup_auth_user_id_by_email(text) TO service_role;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := lower(btrim(COALESCE(NEW.email, '')));
  v_approved_name text;
  v_display_name text;
BEGIN
  SELECT NULLIF(btrim(am.display_name), '')
  INTO v_approved_name
  FROM public.approved_members am
  WHERE am.email = v_email
  LIMIT 1;

  v_display_name := COALESCE(
    NULLIF(btrim(NEW.raw_user_meta_data ->> 'display_name'), ''),
    NULLIF(btrim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    v_approved_name,
    NULLIF(split_part(v_email, '@', 1), ''),
    'Operator'
  );

  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, v_display_name)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.career_scores (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'member')
  ON CONFLICT (user_id, role) DO NOTHING;

  IF v_email = 'deeparajan890@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;

  IF v_email <> '' THEN
    UPDATE public.approved_members
    SET user_id = NEW.id, updated_at = now()
    WHERE email = v_email
      AND (user_id IS NULL OR user_id IS DISTINCT FROM NEW.id);
  END IF;

  RETURN NEW;
END;
$$;

-- Tighten award_xp so paused/expired authenticated callers cannot invoke RPC directly.
CREATE OR REPLACE FUNCTION public.award_xp(
  _user_id uuid,
  _amount integer,
  _source text,
  _coins integer DEFAULT 0
)
RETURNS TABLE (
  new_xp integer,
  new_level integer,
  new_coins integer,
  new_streak integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_today date := (now() AT TIME ZONE 'UTC')::date;
  v_last_active date;
  v_cur_xp integer;
  v_cur_coins integer;
  v_cur_streak integer;
  v_next_xp integer;
  v_next_level integer;
  v_next_coins integer;
  v_next_streak integer;
BEGIN
  IF auth.role() <> 'service_role' THEN
    IF auth.uid() IS DISTINCT FROM _user_id THEN
      RAISE EXCEPTION 'Forbidden: cannot modify another user XP';
    END IF;
    IF NOT public.is_active_member(auth.uid()) THEN
      RAISE EXCEPTION 'Forbidden: membership is not active';
    END IF;
  END IF;

  INSERT INTO public.profiles (id)
  VALUES (_user_id)
  ON CONFLICT (id) DO NOTHING;

  SELECT p.xp, p.coins, p.streak_days, p.last_active_date
  INTO v_cur_xp, v_cur_coins, v_cur_streak, v_last_active
  FROM public.profiles AS p
  WHERE p.id = _user_id
  FOR UPDATE;

  v_next_xp := GREATEST(0, COALESCE(v_cur_xp, 0) + COALESCE(_amount, 0));
  v_next_coins := GREATEST(0, COALESCE(v_cur_coins, 0) + COALESCE(_coins, 0));
  v_next_level := GREATEST(1, 1 + (v_next_xp / 500));

  IF v_last_active = v_today THEN
    v_next_streak := GREATEST(1, COALESCE(v_cur_streak, 1));
  ELSIF v_last_active = (v_today - 1) THEN
    v_next_streak := COALESCE(v_cur_streak, 0) + 1;
  ELSE
    v_next_streak := 1;
  END IF;

  UPDATE public.profiles
  SET
    xp = v_next_xp,
    level = v_next_level,
    coins = v_next_coins,
    streak_days = v_next_streak,
    last_active_date = v_today,
    updated_at = now()
  WHERE id = _user_id;

  INSERT INTO public.xp_events (user_id, amount, source)
  VALUES (_user_id, COALESCE(_amount, 0), COALESCE(NULLIF(_source, ''), 'system'));

  RETURN QUERY SELECT v_next_xp, v_next_level, v_next_coins, v_next_streak;
END;
$$;

-- ============================================================================
-- 3. Bootstrap Initial Admin (deeparajan890@gmail.com)
-- ============================================================================
INSERT INTO public.approved_members (email, status, expires_at, note)
VALUES ('deeparajan890@gmail.com', 'active', NULL, 'Initial administrator')
ON CONFLICT (email) DO UPDATE
SET status = 'active',
    expires_at = NULL;

INSERT INTO public.user_roles (user_id, role)
SELECT au.id, 'admin'::public.app_role
FROM auth.users au
WHERE lower(btrim(COALESCE(au.email, ''))) = 'deeparajan890@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;

-- ============================================================================
-- 4. Row Level Security Enforcement (Task 1.2)
-- ============================================================================
ALTER TABLE public.approved_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "approved_members_admin_all" ON public.approved_members;
CREATE POLICY "approved_members_admin_all"
  ON public.approved_members FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "profiles_select_authenticated" ON public.profiles;
CREATE POLICY "profiles_select_authenticated"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (public.is_active_member(auth.uid()));

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id AND public.is_active_member(auth.uid()))
  WITH CHECK (auth.uid() = id AND public.is_active_member(auth.uid()));

DROP POLICY IF EXISTS "career_scores_select_own" ON public.career_scores;
CREATE POLICY "career_scores_select_own"
  ON public.career_scores FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id AND public.is_active_member(auth.uid()));

DROP POLICY IF EXISTS "missions_select_active" ON public.missions;
CREATE POLICY "missions_select_active"
  ON public.missions FOR SELECT
  TO authenticated
  USING ((active = true AND public.is_active_member(auth.uid())) OR public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "user_missions_select_own" ON public.user_missions;
CREATE POLICY "user_missions_select_own"
  ON public.user_missions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id AND public.is_active_member(auth.uid()));

DROP POLICY IF EXISTS "user_missions_update_own" ON public.user_missions;
CREATE POLICY "user_missions_update_own"
  ON public.user_missions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id AND public.is_active_member(auth.uid()))
  WITH CHECK (auth.uid() = user_id AND public.is_active_member(auth.uid()));

DROP POLICY IF EXISTS "goal_mission_completions_select_own" ON public.goal_mission_completions;
CREATE POLICY "goal_mission_completions_select_own"
  ON public.goal_mission_completions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id AND public.is_active_member(auth.uid()));

DROP POLICY IF EXISTS "xp_events_select_own" ON public.xp_events;
CREATE POLICY "xp_events_select_own"
  ON public.xp_events FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id AND public.is_active_member(auth.uid()));

DROP POLICY IF EXISTS "user_courses_all_own" ON public.user_courses;
CREATE POLICY "user_courses_all_own"
  ON public.user_courses FOR ALL
  TO authenticated
  USING (auth.uid() = user_id AND public.is_active_member(auth.uid()))
  WITH CHECK (auth.uid() = user_id AND public.is_active_member(auth.uid()));

DROP POLICY IF EXISTS "jobs_all_own" ON public.jobs;
CREATE POLICY "jobs_all_own"
  ON public.jobs FOR ALL
  TO authenticated
  USING (auth.uid() = user_id AND public.is_active_member(auth.uid()))
  WITH CHECK (auth.uid() = user_id AND public.is_active_member(auth.uid()));

DROP POLICY IF EXISTS "ai_conversations_all_own" ON public.ai_conversations;
CREATE POLICY "ai_conversations_all_own"
  ON public.ai_conversations FOR ALL
  TO authenticated
  USING (auth.uid() = user_id AND public.is_active_member(auth.uid()))
  WITH CHECK (auth.uid() = user_id AND public.is_active_member(auth.uid()));

DROP POLICY IF EXISTS "ai_messages_all_own" ON public.ai_messages;
CREATE POLICY "ai_messages_all_own"
  ON public.ai_messages FOR ALL
  TO authenticated
  USING (
    auth.uid() = user_id
    AND public.is_active_member(auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.ai_conversations c
      WHERE c.id = conversation_id AND c.user_id = auth.uid()
    )
  )
  WITH CHECK (
    auth.uid() = user_id
    AND public.is_active_member(auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.ai_conversations c
      WHERE c.id = conversation_id AND c.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "career_proofs_all_own" ON public.career_proofs;
CREATE POLICY "career_proofs_all_own"
  ON public.career_proofs FOR ALL
  TO authenticated
  USING (auth.uid() = user_id AND public.is_active_member(auth.uid()))
  WITH CHECK (auth.uid() = user_id AND public.is_active_member(auth.uid()));

DROP POLICY IF EXISTS "diamond_goals_all_own" ON public.diamond_goals;
CREATE POLICY "diamond_goals_all_own"
  ON public.diamond_goals FOR ALL
  TO authenticated
  USING (auth.uid() = member_id AND public.is_active_member(auth.uid()))
  WITH CHECK (auth.uid() = member_id AND public.is_active_member(auth.uid()));

DROP POLICY IF EXISTS "goal_milestones_all_own" ON public.goal_milestones;
CREATE POLICY "goal_milestones_all_own"
  ON public.goal_milestones FOR ALL
  TO authenticated
  USING (
    public.is_active_member(auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.diamond_goals g
      WHERE g.id = goal_id AND g.member_id = auth.uid()
    )
  )
  WITH CHECK (
    public.is_active_member(auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.diamond_goals g
      WHERE g.id = goal_id AND g.member_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "weekly_reviews_all_own" ON public.weekly_reviews;
CREATE POLICY "weekly_reviews_all_own"
  ON public.weekly_reviews FOR ALL
  TO authenticated
  USING (auth.uid() = user_id AND public.is_active_member(auth.uid()))
  WITH CHECK (auth.uid() = user_id AND public.is_active_member(auth.uid()));
