-- One Clear Career Power Index (CPI) Score migration (@bluechip/supabase)
-- Tracks real completed pillar checks separately from onboarding baseline scores,
-- extends career_proofs into the unified Achievement Vault, connects /career
-- diagnostic session tables directly to auth.users with active-member RLS,
-- normalizes legacy 0-25 baseline rows to 1-100, and recomputes profiles.cpi_score
-- as the plain rounded six-area average.

-- ============================================================================
-- 1. Track real completed pillar checks separately on public.career_scores
--    and normalize legacy 0-25 baseline rows idempotently on first application
-- ============================================================================
DO $$
DECLARE
  v_first_run boolean;
BEGIN
  SELECT NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'career_scores'
      AND column_name = 'checked_pillars'
  )
  INTO v_first_run;

  ALTER TABLE public.career_scores
    ADD COLUMN IF NOT EXISTS checked_pillars text[] NOT NULL DEFAULT '{}'::text[];

  IF v_first_run THEN
    WITH recorded_checks AS (
      SELECT
        rc.user_id,
        split_part(rc.claim_key, ':', 2) AS pillar
      FROM public.reward_claims AS rc
      WHERE rc.action_type = 'pillar_check'
        AND rc.claim_key IS NOT NULL
      UNION
      SELECT
        xe.user_id,
        split_part(xe.source, ':', 2) AS pillar
      FROM public.xp_events AS xe
      WHERE xe.source LIKE 'pillar_check:%'
         OR xe.source LIKE 'engine:%'
    ),
    valid_checks AS (
      SELECT
        user_id,
        ARRAY_AGG(DISTINCT pillar ORDER BY pillar) AS pillars
      FROM recorded_checks
      WHERE pillar IN ('clarity', 'authority', 'reach', 'evidence', 'energy', 'revenue')
      GROUP BY user_id
    )
    UPDATE public.career_scores AS cs
    SET checked_pillars = COALESCE(
      (
        SELECT ARRAY_AGG(DISTINCT p ORDER BY p)
        FROM unnest(COALESCE(cs.checked_pillars, '{}'::text[]) || vc.pillars) AS p
        WHERE p IN ('clarity', 'authority', 'reach', 'evidence', 'energy', 'revenue')
      ),
      '{}'::text[]
    )
    FROM valid_checks AS vc
    WHERE cs.user_id = vc.user_id;

    UPDATE public.career_scores AS cs
    SET
      clarity = CASE
        WHEN NOT ('clarity' = ANY(cs.checked_pillars)) AND cs.clarity BETWEEN 1 AND 25
          THEN LEAST(100, GREATEST(1, cs.clarity * 4))
        ELSE cs.clarity
      END,
      authority = CASE
        WHEN NOT ('authority' = ANY(cs.checked_pillars)) AND cs.authority BETWEEN 1 AND 25
          THEN LEAST(100, GREATEST(1, cs.authority * 4))
        ELSE cs.authority
      END,
      reach = CASE
        WHEN NOT ('reach' = ANY(cs.checked_pillars)) AND cs.reach BETWEEN 1 AND 25
          THEN LEAST(100, GREATEST(1, cs.reach * 4))
        ELSE cs.reach
      END,
      evidence = CASE
        WHEN NOT ('evidence' = ANY(cs.checked_pillars)) AND cs.evidence BETWEEN 1 AND 25
          THEN LEAST(100, GREATEST(1, cs.evidence * 4))
        ELSE cs.evidence
      END,
      energy = CASE
        WHEN NOT ('energy' = ANY(cs.checked_pillars)) AND cs.energy BETWEEN 1 AND 25
          THEN LEAST(100, GREATEST(1, cs.energy * 4))
        ELSE cs.energy
      END,
      revenue = CASE
        WHEN NOT ('revenue' = ANY(cs.checked_pillars)) AND cs.revenue BETWEEN 1 AND 25
          THEN LEAST(100, GREATEST(1, cs.revenue * 4))
        ELSE cs.revenue
      END
    FROM public.profiles AS p
    WHERE p.id = cs.user_id
      AND p.onboarding_completed = true
      AND (
        (
          COALESCE(array_length(cs.checked_pillars, 1), 0) = 0
          AND GREATEST(cs.clarity, cs.authority, cs.reach, cs.evidence, cs.energy, cs.revenue) BETWEEN 1 AND 25
        )
        OR p.cpi_score > 25
      );
  END IF;
END
$$;

-- ============================================================================
-- 2. Extend public.career_proofs for the unified Achievement Vault
-- ============================================================================
ALTER TABLE public.career_proofs
  ADD COLUMN IF NOT EXISTS category text,
  ADD COLUMN IF NOT EXISTS raw_input text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS polished_bullet text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS quality_score integer,
  ADD COLUMN IF NOT EXISTS quality_note text NOT NULL DEFAULT '';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'career_proofs_quality_score_range'
      AND conrelid = 'public.career_proofs'::regclass
  ) THEN
    ALTER TABLE public.career_proofs
      ADD CONSTRAINT career_proofs_quality_score_range
      CHECK (quality_score IS NULL OR (quality_score >= 0 AND quality_score <= 100));
  END IF;
END
$$;

-- ============================================================================
-- 3. Bind /career session and rewrite tables to auth.users + active-member RLS
-- ============================================================================
ALTER TABLE public.clarity_sessions
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.clarity_sessions
  ALTER COLUMN member_id DROP NOT NULL;
CREATE INDEX IF NOT EXISTS idx_clarity_sessions_user_created
  ON public.clarity_sessions (user_id, created_at DESC);

ALTER TABLE public.authority_sessions
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.authority_sessions
  ALTER COLUMN member_id DROP NOT NULL;
CREATE INDEX IF NOT EXISTS idx_authority_sessions_user_created
  ON public.authority_sessions (user_id, created_at DESC);

ALTER TABLE public.reach_sessions
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.reach_sessions
  ALTER COLUMN member_id DROP NOT NULL;
CREATE INDEX IF NOT EXISTS idx_reach_sessions_user_created
  ON public.reach_sessions (user_id, created_at DESC);

ALTER TABLE public.energy_sessions
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.energy_sessions
  ALTER COLUMN member_id DROP NOT NULL;
CREATE INDEX IF NOT EXISTS idx_energy_sessions_user_created
  ON public.energy_sessions (user_id, created_at DESC);

ALTER TABLE public.energy_rewrites
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.energy_rewrites
  ALTER COLUMN member_id DROP NOT NULL;
CREATE INDEX IF NOT EXISTS idx_energy_rewrites_user_created
  ON public.energy_rewrites (user_id, created_at DESC);

ALTER TABLE public.revenue_sessions
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.revenue_sessions
  ALTER COLUMN member_id DROP NOT NULL;
CREATE INDEX IF NOT EXISTS idx_revenue_sessions_user_created
  ON public.revenue_sessions (user_id, created_at DESC);

-- RLS policies: owner + active member access on all /career diagnostic tables
DROP POLICY IF EXISTS "clarity_sessions_all_own" ON public.clarity_sessions;
CREATE POLICY "clarity_sessions_all_own"
  ON public.clarity_sessions FOR ALL
  TO authenticated
  USING ((select auth.uid()) = user_id AND public.is_active_member((select auth.uid())))
  WITH CHECK ((select auth.uid()) = user_id AND public.is_active_member((select auth.uid())));

DROP POLICY IF EXISTS "authority_sessions_all_own" ON public.authority_sessions;
CREATE POLICY "authority_sessions_all_own"
  ON public.authority_sessions FOR ALL
  TO authenticated
  USING ((select auth.uid()) = user_id AND public.is_active_member((select auth.uid())))
  WITH CHECK ((select auth.uid()) = user_id AND public.is_active_member((select auth.uid())));

DROP POLICY IF EXISTS "reach_sessions_all_own" ON public.reach_sessions;
CREATE POLICY "reach_sessions_all_own"
  ON public.reach_sessions FOR ALL
  TO authenticated
  USING ((select auth.uid()) = user_id AND public.is_active_member((select auth.uid())))
  WITH CHECK ((select auth.uid()) = user_id AND public.is_active_member((select auth.uid())));

DROP POLICY IF EXISTS "energy_sessions_all_own" ON public.energy_sessions;
CREATE POLICY "energy_sessions_all_own"
  ON public.energy_sessions FOR ALL
  TO authenticated
  USING ((select auth.uid()) = user_id AND public.is_active_member((select auth.uid())))
  WITH CHECK ((select auth.uid()) = user_id AND public.is_active_member((select auth.uid())));

DROP POLICY IF EXISTS "energy_rewrites_all_own" ON public.energy_rewrites;
CREATE POLICY "energy_rewrites_all_own"
  ON public.energy_rewrites FOR ALL
  TO authenticated
  USING ((select auth.uid()) = user_id AND public.is_active_member((select auth.uid())))
  WITH CHECK ((select auth.uid()) = user_id AND public.is_active_member((select auth.uid())));

DROP POLICY IF EXISTS "revenue_sessions_all_own" ON public.revenue_sessions;
CREATE POLICY "revenue_sessions_all_own"
  ON public.revenue_sessions FOR ALL
  TO authenticated
  USING ((select auth.uid()) = user_id AND public.is_active_member((select auth.uid())))
  WITH CHECK ((select auth.uid()) = user_id AND public.is_active_member((select auth.uid())));

-- ============================================================================
-- 4. Recompute profiles.cpi_score as plain rounded average across all six areas
-- ============================================================================
UPDATE public.profiles AS p
SET cpi_score = ROUND(
  (cs.clarity + cs.authority + cs.reach + cs.evidence + cs.energy + cs.revenue)::numeric / 6.0
)::integer
FROM public.career_scores AS cs
WHERE cs.user_id = p.id;
