-- Initial database schema for Bluechip CareerOS (@bluechip/supabase)
-- Derived from packages/supabase/src/types.ts and server/client query patterns.

-- ============================================================================
-- 1. Enums
-- ============================================================================
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('admin', 'member');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.job_priority AS ENUM ('high', 'medium', 'low');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.job_stage AS ENUM (
    'wishlist',
    'applied',
    'phone_screen',
    'interview',
    'final_round',
    'offer',
    'closed'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ============================================================================
-- 2. Utility Triggers
-- ============================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ============================================================================
-- 3. Core User & Gamification Tables
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT 'Operator',
  first_name text,
  last_name text,
  avatar_url text,
  headline text,
  job_title text,
  industry text,
  current_company text,
  city text,
  years_experience integer,
  linkedin_status text,
  linkedin_url text,
  primary_goal text,
  biggest_challenge text,
  target_role text,
  target_timeline text,
  last_promotion text,
  onboarding_completed boolean NOT NULL DEFAULT false,
  level integer NOT NULL DEFAULT 1,
  xp integer NOT NULL DEFAULT 0,
  coins integer NOT NULL DEFAULT 0,
  streak_days integer NOT NULL DEFAULT 0,
  cpi_score integer NOT NULL DEFAULT 0,
  tier text NOT NULL DEFAULT 'L1',
  last_active_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.career_scores (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  clarity integer NOT NULL DEFAULT 0,
  authority integer NOT NULL DEFAULT 0,
  reach integer NOT NULL DEFAULT 0,
  evidence integer NOT NULL DEFAULT 0,
  energy integer NOT NULL DEFAULT 0,
  revenue integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL DEFAULT 'member',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT user_roles_user_id_role_key UNIQUE (user_id, role)
);

CREATE TABLE IF NOT EXISTS public.missions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  category text NOT NULL DEFAULT 'daily',
  xp_reward integer NOT NULL DEFAULT 25,
  coin_reward integer NOT NULL DEFAULT 10,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_missions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mission_id uuid NOT NULL CONSTRAINT user_missions_mission_id_fkey REFERENCES public.missions(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending',
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.goal_mission_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mission_slug text NOT NULL,
  completed_on date NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')::date,
  xp_awarded integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT goal_mission_completions_user_slug_day_key UNIQUE (user_id, mission_slug, completed_on)
);

CREATE TABLE IF NOT EXISTS public.xp_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount integer NOT NULL,
  source text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================================================
-- 4. Learning, Jobs, AI Copilot & Command Center Tables
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.user_courses (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_slug text NOT NULL,
  completed_modules integer[] NOT NULL DEFAULT '{}'::integer[],
  notes text NOT NULL DEFAULT '',
  course_completed_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, course_slug)
);

CREATE TABLE IF NOT EXISTS public.jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  company text NOT NULL,
  role text NOT NULL,
  job_url text,
  jd_text text,
  ctc_min numeric,
  ctc_max numeric,
  source text,
  recruiter_name text,
  recruiter_contact text,
  target_start_date date,
  priority public.job_priority NOT NULL DEFAULT 'medium',
  notes text,
  notes_log jsonb NOT NULL DEFAULT '[]'::jsonb,
  outcome text,
  stage public.job_stage NOT NULL DEFAULT 'wishlist',
  stage_entered_at timestamptz NOT NULL DEFAULT now(),
  stage_history jsonb NOT NULL DEFAULT '[]'::jsonb,
  follow_up_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.ai_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  copilot_slug text NOT NULL,
  title text NOT NULL DEFAULT 'New conversation',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.ai_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL CONSTRAINT ai_messages_conversation_id_fkey REFERENCES public.ai_conversations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.career_proofs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL CONSTRAINT career_proofs_user_id_fkey REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  proof_type text NOT NULL,
  description text NOT NULL DEFAULT '',
  impact text NOT NULL DEFAULT '',
  metric text NOT NULL DEFAULT '',
  proof_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.diamond_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL CONSTRAINT diamond_goals_member_id_fkey REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  target_role text,
  target_date date NOT NULL,
  timeline text,
  progress integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.goal_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id uuid NOT NULL CONSTRAINT goal_milestones_goal_id_fkey REFERENCES public.diamond_goals(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  target_date date,
  sort_order integer NOT NULL DEFAULT 0,
  completed boolean NOT NULL DEFAULT false,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.weekly_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL CONSTRAINT weekly_reviews_user_id_fkey REFERENCES public.profiles(id) ON DELETE CASCADE,
  week_start date NOT NULL,
  moved_forward text NOT NULL DEFAULT '',
  blockers text NOT NULL DEFAULT '',
  next_priority text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT weekly_reviews_user_id_week_start_key UNIQUE (user_id, week_start)
);

-- ============================================================================
-- 5. Diamond Career Workspace Tables (service-role accessed via HMAC session)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.members (
  id uuid PRIMARY KEY,
  access_code_hash text NOT NULL,
  role_title text,
  industry text,
  years_experience integer,
  career_goal text,
  target_timeline text,
  first_seen timestamptz NOT NULL DEFAULT now(),
  last_seen timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.clarity_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL CONSTRAINT clarity_sessions_member_id_fkey REFERENCES public.members(id) ON DELETE CASCADE,
  clarity_score integer NOT NULL,
  specificity_score integer NOT NULL,
  market_gap_score integer NOT NULL,
  velocity_score integer NOT NULL,
  north_star_role text NOT NULL,
  persona_statement text NOT NULL,
  market_gap_analysis text NOT NULL,
  upskill_plan text NOT NULL,
  score_reasoning text NOT NULL,
  positioning_headlines jsonb NOT NULL DEFAULT '[]'::jsonb,
  power_signals jsonb NOT NULL DEFAULT '[]'::jsonb,
  form_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  followup_transcript jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.authority_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL CONSTRAINT authority_sessions_member_id_fkey REFERENCES public.members(id) ON DELETE CASCADE,
  authority_score integer NOT NULL,
  thought_leadership_score integer NOT NULL,
  consistency_score integer NOT NULL,
  recognition_score integer NOT NULL,
  framework_strength_score integer NOT NULL,
  framework_name text NOT NULL,
  framework_illustration text NOT NULL,
  framework_structure jsonb NOT NULL DEFAULT '[]'::jsonb,
  authority_audit text NOT NULL,
  this_weeks_action text NOT NULL,
  score_reasoning text NOT NULL,
  form_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  followup_transcript jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.reach_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL CONSTRAINT reach_sessions_member_id_fkey REFERENCES public.members(id) ON DELETE CASCADE,
  reach_score integer NOT NULL,
  brand_score integer NOT NULL,
  find_people_score integer NOT NULL,
  insights_score integer NOT NULL,
  relationships_score integer NOT NULL,
  visibility_audit text NOT NULL,
  seven_day_sprint jsonb NOT NULL DEFAULT '[]'::jsonb,
  thirty_day_trajectory jsonb NOT NULL DEFAULT '[]'::jsonb,
  score_reasoning text NOT NULL,
  form_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  followup_transcript jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.evidence_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL CONSTRAINT evidence_entries_member_id_fkey REFERENCES public.members(id) ON DELETE CASCADE,
  category text NOT NULL,
  raw_input text NOT NULL,
  polished_bullet text NOT NULL,
  quality_score integer NOT NULL,
  quality_note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  edited_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.energy_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL CONSTRAINT energy_sessions_member_id_fkey REFERENCES public.members(id) ON DELETE CASCADE,
  energy_score integer NOT NULL,
  clarity_thought_score integer NOT NULL,
  command_room_score integer NOT NULL,
  composure_score integer NOT NULL,
  conviction_score integer NOT NULL,
  consideration_score integer NOT NULL,
  presence_audit text NOT NULL,
  fixes_list jsonb NOT NULL DEFAULT '[]'::jsonb,
  weekly_practice jsonb NOT NULL DEFAULT '[]'::jsonb,
  practice_checks jsonb NOT NULL DEFAULT '{}'::jsonb,
  score_reasoning text NOT NULL,
  form_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  followup_transcript jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.energy_rewrites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL CONSTRAINT energy_rewrites_member_id_fkey REFERENCES public.members(id) ON DELETE CASCADE,
  context_type text NOT NULL,
  original_text text NOT NULL,
  rewritten_text text NOT NULL,
  what_changed jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.revenue_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL CONSTRAINT revenue_sessions_member_id_fkey REFERENCES public.members(id) ON DELETE CASCADE,
  revenue_score integer NOT NULL,
  market_alignment_score integer NOT NULL,
  negotiation_readiness_score integer NOT NULL,
  current_ctc numeric NOT NULL,
  market_range_low numeric NOT NULL,
  market_range_median numeric NOT NULL,
  market_range_high numeric NOT NULL,
  gap_analysis text NOT NULL,
  leverage_points jsonb NOT NULL DEFAULT '[]'::jsonb,
  sources_used jsonb NOT NULL DEFAULT '[]'::jsonb,
  score_reasoning text NOT NULL,
  form_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================================================
-- 6. Useful Indexes
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_profiles_xp_desc ON public.profiles (xp DESC);
CREATE INDEX IF NOT EXISTS idx_user_missions_user_id ON public.user_missions (user_id);
CREATE INDEX IF NOT EXISTS idx_xp_events_user_created ON public.xp_events (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_goal_mission_completions_user_date ON public.goal_mission_completions (user_id, completed_on DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_user_updated ON public.jobs (user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_conversations_user_slug ON public.ai_conversations (user_id, copilot_slug, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_messages_conv_created ON public.ai_messages (conversation_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_diamond_goals_member_updated ON public.diamond_goals (member_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_goal_milestones_goal_sort ON public.goal_milestones (goal_id, sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_career_proofs_user_date ON public.career_proofs (user_id, proof_date DESC NULLS LAST, created_at DESC);

-- ============================================================================
-- 7. updated_at Triggers
-- ============================================================================
DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_career_scores_updated_at ON public.career_scores;
CREATE TRIGGER trg_career_scores_updated_at BEFORE UPDATE ON public.career_scores
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_user_courses_updated_at ON public.user_courses;
CREATE TRIGGER trg_user_courses_updated_at BEFORE UPDATE ON public.user_courses
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_jobs_updated_at ON public.jobs;
CREATE TRIGGER trg_jobs_updated_at BEFORE UPDATE ON public.jobs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_ai_conversations_updated_at ON public.ai_conversations;
CREATE TRIGGER trg_ai_conversations_updated_at BEFORE UPDATE ON public.ai_conversations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_career_proofs_updated_at ON public.career_proofs;
CREATE TRIGGER trg_career_proofs_updated_at BEFORE UPDATE ON public.career_proofs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_diamond_goals_updated_at ON public.diamond_goals;
CREATE TRIGGER trg_diamond_goals_updated_at BEFORE UPDATE ON public.diamond_goals
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_goal_milestones_updated_at ON public.goal_milestones;
CREATE TRIGGER trg_goal_milestones_updated_at BEFORE UPDATE ON public.goal_milestones
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_weekly_reviews_updated_at ON public.weekly_reviews;
CREATE TRIGGER trg_weekly_reviews_updated_at BEFORE UPDATE ON public.weekly_reviews
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_members_updated_at ON public.members;
CREATE TRIGGER trg_members_updated_at BEFORE UPDATE ON public.members
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Prevent client-role updates from altering server-managed gamification/onboarding fields directly.
CREATE OR REPLACE FUNCTION public.guard_profile_privileged_columns()
RETURNS trigger
LANGUAGE plpgsql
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
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_guard_privileged ON public.profiles;
CREATE TRIGGER trg_profiles_guard_privileged BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_privileged_columns();

-- ============================================================================
-- 8. Auth Signup Provisioning Trigger & RPC Functions
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_display_name text;
BEGIN
  v_display_name := COALESCE(
    NULLIF(btrim(NEW.raw_user_meta_data ->> 'display_name'), ''),
    NULLIF(btrim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(split_part(COALESCE(NEW.email, ''), '@', 1), ''),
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

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  );
$$;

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
  IF auth.role() <> 'service_role' AND auth.uid() IS DISTINCT FROM _user_id THEN
    RAISE EXCEPTION 'Forbidden: cannot modify another user XP';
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

REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.award_xp(uuid, integer, text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.award_xp(uuid, integer, text, integer) TO authenticated, service_role;

-- ============================================================================
-- 9. Row Level Security (RLS)
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goal_mission_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.xp_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_proofs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diamond_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goal_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clarity_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.authority_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reach_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evidence_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.energy_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.energy_rewrites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.revenue_sessions ENABLE ROW LEVEL SECURITY;

-- profiles: readable by authenticated users (leaderboard), editable only by owner
DROP POLICY IF EXISTS "profiles_select_authenticated" ON public.profiles;
CREATE POLICY "profiles_select_authenticated"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- career_scores: owner can view
DROP POLICY IF EXISTS "career_scores_select_own" ON public.career_scores;
CREATE POLICY "career_scores_select_own"
  ON public.career_scores FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- user_roles: owner can read own roles; admins can manage
DROP POLICY IF EXISTS "user_roles_select_own" ON public.user_roles;
CREATE POLICY "user_roles_select_own"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

-- missions: authenticated users can read active missions
DROP POLICY IF EXISTS "missions_select_active" ON public.missions;
CREATE POLICY "missions_select_active"
  ON public.missions FOR SELECT
  TO authenticated
  USING (active = true OR public.has_role(auth.uid(), 'admin'));

-- user_missions: owner can view and update own assigned missions
DROP POLICY IF EXISTS "user_missions_select_own" ON public.user_missions;
CREATE POLICY "user_missions_select_own"
  ON public.user_missions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_missions_update_own" ON public.user_missions;
CREATE POLICY "user_missions_update_own"
  ON public.user_missions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- goal_mission_completions: owner can view
DROP POLICY IF EXISTS "goal_mission_completions_select_own" ON public.goal_mission_completions;
CREATE POLICY "goal_mission_completions_select_own"
  ON public.goal_mission_completions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- xp_events: owner can view
DROP POLICY IF EXISTS "xp_events_select_own" ON public.xp_events;
CREATE POLICY "xp_events_select_own"
  ON public.xp_events FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- user_courses: owner full CRUD
DROP POLICY IF EXISTS "user_courses_all_own" ON public.user_courses;
CREATE POLICY "user_courses_all_own"
  ON public.user_courses FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- jobs: owner full CRUD
DROP POLICY IF EXISTS "jobs_all_own" ON public.jobs;
CREATE POLICY "jobs_all_own"
  ON public.jobs FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ai_conversations: owner full CRUD
DROP POLICY IF EXISTS "ai_conversations_all_own" ON public.ai_conversations;
CREATE POLICY "ai_conversations_all_own"
  ON public.ai_conversations FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ai_messages: owner full CRUD (tied to owned conversation)
DROP POLICY IF EXISTS "ai_messages_all_own" ON public.ai_messages;
CREATE POLICY "ai_messages_all_own"
  ON public.ai_messages FOR ALL
  TO authenticated
  USING (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.ai_conversations c
      WHERE c.id = conversation_id AND c.user_id = auth.uid()
    )
  )
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.ai_conversations c
      WHERE c.id = conversation_id AND c.user_id = auth.uid()
    )
  );

-- career_proofs: owner full CRUD
DROP POLICY IF EXISTS "career_proofs_all_own" ON public.career_proofs;
CREATE POLICY "career_proofs_all_own"
  ON public.career_proofs FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- diamond_goals: owner full CRUD
DROP POLICY IF EXISTS "diamond_goals_all_own" ON public.diamond_goals;
CREATE POLICY "diamond_goals_all_own"
  ON public.diamond_goals FOR ALL
  TO authenticated
  USING (auth.uid() = member_id)
  WITH CHECK (auth.uid() = member_id);

-- goal_milestones: owner full CRUD via parent diamond_goals
DROP POLICY IF EXISTS "goal_milestones_all_own" ON public.goal_milestones;
CREATE POLICY "goal_milestones_all_own"
  ON public.goal_milestones FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.diamond_goals g
      WHERE g.id = goal_id AND g.member_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.diamond_goals g
      WHERE g.id = goal_id AND g.member_id = auth.uid()
    )
  );

-- weekly_reviews: owner full CRUD
DROP POLICY IF EXISTS "weekly_reviews_all_own" ON public.weekly_reviews;
CREATE POLICY "weekly_reviews_all_own"
  ON public.weekly_reviews FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
