-- Profile Resume storage + structured profile & Moonlight discovery workspace (@bluechip/supabase)
-- Adds private `resumes` Storage bucket with user-scoped + active-member RLS policies,
-- `public.member_resumes` for persisted opt-in Profile Resumes, and
-- `public.moonlight_profiles`, `public.moonlight_opportunities`, and `public.moonlight_service_runs`.

-- ============================================================================
-- 1. Private Storage Bucket & RLS Policies (resumes)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('resumes', 'resumes', false, 10485760, ARRAY['application/pdf'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "resumes_bucket_select_own" ON storage.objects;
CREATE POLICY "resumes_bucket_select_own"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
    AND (select public.is_active_member((select auth.uid())))
  );

DROP POLICY IF EXISTS "resumes_bucket_insert_own" ON storage.objects;
CREATE POLICY "resumes_bucket_insert_own"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
    AND (select public.is_active_member((select auth.uid())))
  );

DROP POLICY IF EXISTS "resumes_bucket_update_own" ON storage.objects;
CREATE POLICY "resumes_bucket_update_own"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
    AND (select public.is_active_member((select auth.uid())))
  )
  WITH CHECK (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
    AND (select public.is_active_member((select auth.uid())))
  );

DROP POLICY IF EXISTS "resumes_bucket_delete_own" ON storage.objects;
CREATE POLICY "resumes_bucket_delete_own"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
    AND (select public.is_active_member((select auth.uid())))
  );

-- ============================================================================
-- 2. Opt-in Persisted Profile Resumes (public.member_resumes)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.member_resumes (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  storage_path text NOT NULL,
  file_name text NOT NULL,
  file_size_bytes integer NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 10485760),
  page_count integer NOT NULL DEFAULT 1 CHECK (page_count >= 1),
  word_count integer NOT NULL DEFAULT 0 CHECK (word_count >= 0),
  extracted_text text NOT NULL,
  layout_meta jsonb NOT NULL DEFAULT '{}'::jsonb,
  structured_summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  summary_status text NOT NULL DEFAULT 'ready' CHECK (summary_status IN ('ready', 'fallback')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_member_resumes_updated_at ON public.member_resumes;
CREATE TRIGGER trg_member_resumes_updated_at
  BEFORE UPDATE ON public.member_resumes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.member_resumes ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.member_resumes FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.member_resumes TO authenticated;
GRANT ALL ON public.member_resumes TO service_role;

DROP POLICY IF EXISTS "member_resumes_select_own" ON public.member_resumes;
CREATE POLICY "member_resumes_select_own"
  ON public.member_resumes FOR SELECT
  TO authenticated
  USING (
    (select auth.uid()) = user_id
    AND (select public.is_active_member((select auth.uid())))
  );

DROP POLICY IF EXISTS "member_resumes_insert_own" ON public.member_resumes;
CREATE POLICY "member_resumes_insert_own"
  ON public.member_resumes FOR INSERT
  TO authenticated
  WITH CHECK (
    (select auth.uid()) = user_id
    AND (select public.is_active_member((select auth.uid())))
  );

DROP POLICY IF EXISTS "member_resumes_update_own" ON public.member_resumes;
CREATE POLICY "member_resumes_update_own"
  ON public.member_resumes FOR UPDATE
  TO authenticated
  USING (
    (select auth.uid()) = user_id
    AND (select public.is_active_member((select auth.uid())))
  )
  WITH CHECK (
    (select auth.uid()) = user_id
    AND (select public.is_active_member((select auth.uid())))
  );

DROP POLICY IF EXISTS "member_resumes_delete_own" ON public.member_resumes;
CREATE POLICY "member_resumes_delete_own"
  ON public.member_resumes FOR DELETE
  TO authenticated
  USING (
    (select auth.uid()) = user_id
    AND (select public.is_active_member((select auth.uid())))
  );

-- ============================================================================
-- 3. Moonlight Calibration Profile (public.moonlight_profiles)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.moonlight_profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  weekly_hours integer NOT NULL DEFAULT 5 CHECK (weekly_hours >= 1 AND weekly_hours <= 60),
  monthly_target_inr integer CHECK (monthly_target_inr IS NULL OR monthly_target_inr >= 0),
  visibility_mode text NOT NULL DEFAULT 'balanced' CHECK (visibility_mode IN ('stealth_b2b', 'balanced', 'public_brand')),
  day_job_constraints text NOT NULL DEFAULT '',
  preferred_formats text[] NOT NULL DEFAULT '{}'::text[],
  additional_notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_moonlight_profiles_updated_at ON public.moonlight_profiles;
CREATE TRIGGER trg_moonlight_profiles_updated_at
  BEFORE UPDATE ON public.moonlight_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.moonlight_profiles ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.moonlight_profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.moonlight_profiles TO authenticated;
GRANT ALL ON public.moonlight_profiles TO service_role;

DROP POLICY IF EXISTS "moonlight_profiles_select_own" ON public.moonlight_profiles;
CREATE POLICY "moonlight_profiles_select_own"
  ON public.moonlight_profiles FOR SELECT
  TO authenticated
  USING (
    (select auth.uid()) = user_id
    AND (select public.is_active_member((select auth.uid())))
  );

DROP POLICY IF EXISTS "moonlight_profiles_insert_own" ON public.moonlight_profiles;
CREATE POLICY "moonlight_profiles_insert_own"
  ON public.moonlight_profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    (select auth.uid()) = user_id
    AND (select public.is_active_member((select auth.uid())))
  );

DROP POLICY IF EXISTS "moonlight_profiles_update_own" ON public.moonlight_profiles;
CREATE POLICY "moonlight_profiles_update_own"
  ON public.moonlight_profiles FOR UPDATE
  TO authenticated
  USING (
    (select auth.uid()) = user_id
    AND (select public.is_active_member((select auth.uid())))
  )
  WITH CHECK (
    (select auth.uid()) = user_id
    AND (select public.is_active_member((select auth.uid())))
  );

DROP POLICY IF EXISTS "moonlight_profiles_delete_own" ON public.moonlight_profiles;
CREATE POLICY "moonlight_profiles_delete_own"
  ON public.moonlight_profiles FOR DELETE
  TO authenticated
  USING (
    (select auth.uid()) = user_id
    AND (select public.is_active_member((select auth.uid())))
  );

-- ============================================================================
-- 4. Moonlight Discovered & Saved Opportunities (public.moonlight_opportunities)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.moonlight_opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  batch_id uuid NOT NULL,
  title text NOT NULL,
  category text NOT NULL CHECK (
    category IN ('advisory', 'freelance', 'coaching', 'workshops', 'audits', 'digital_assets', 'writing', 'micro_products')
  ),
  tagline text NOT NULL DEFAULT '',
  fit_rationale text NOT NULL DEFAULT '',
  resume_signals text[] NOT NULL DEFAULT '{}'::text[],
  est_monthly_min_inr integer NOT NULL DEFAULT 0 CHECK (est_monthly_min_inr >= 0),
  est_monthly_max_inr integer NOT NULL DEFAULT 0 CHECK (est_monthly_max_inr >= 0),
  est_hourly_inr integer NOT NULL DEFAULT 0 CHECK (est_hourly_inr >= 0),
  hours_per_week integer NOT NULL DEFAULT 4 CHECK (hours_per_week >= 1 AND hours_per_week <= 60),
  time_to_first_rupee text NOT NULL DEFAULT '',
  conflict_risk text NOT NULL DEFAULT 'low' CHECK (conflict_risk IN ('low', 'medium', 'high')),
  visibility_fit text NOT NULL DEFAULT 'balanced' CHECK (visibility_fit IN ('stealth_b2b', 'balanced', 'public_brand')),
  is_saved boolean NOT NULL DEFAULT false,
  sprint_steps jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_moonlight_opportunities_user_saved
  ON public.moonlight_opportunities (user_id, is_saved, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_moonlight_opportunities_user_batch
  ON public.moonlight_opportunities (user_id, batch_id);

DROP TRIGGER IF EXISTS trg_moonlight_opportunities_updated_at ON public.moonlight_opportunities;
CREATE TRIGGER trg_moonlight_opportunities_updated_at
  BEFORE UPDATE ON public.moonlight_opportunities
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.moonlight_opportunities ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.moonlight_opportunities FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.moonlight_opportunities TO authenticated;
GRANT ALL ON public.moonlight_opportunities TO service_role;

DROP POLICY IF EXISTS "moonlight_opportunities_select_own" ON public.moonlight_opportunities;
CREATE POLICY "moonlight_opportunities_select_own"
  ON public.moonlight_opportunities FOR SELECT
  TO authenticated
  USING (
    (select auth.uid()) = user_id
    AND (select public.is_active_member((select auth.uid())))
  );

DROP POLICY IF EXISTS "moonlight_opportunities_insert_own" ON public.moonlight_opportunities;
CREATE POLICY "moonlight_opportunities_insert_own"
  ON public.moonlight_opportunities FOR INSERT
  TO authenticated
  WITH CHECK (
    (select auth.uid()) = user_id
    AND (select public.is_active_member((select auth.uid())))
  );

DROP POLICY IF EXISTS "moonlight_opportunities_update_own" ON public.moonlight_opportunities;
CREATE POLICY "moonlight_opportunities_update_own"
  ON public.moonlight_opportunities FOR UPDATE
  TO authenticated
  USING (
    (select auth.uid()) = user_id
    AND (select public.is_active_member((select auth.uid())))
  )
  WITH CHECK (
    (select auth.uid()) = user_id
    AND (select public.is_active_member((select auth.uid())))
  );

DROP POLICY IF EXISTS "moonlight_opportunities_delete_own" ON public.moonlight_opportunities;
CREATE POLICY "moonlight_opportunities_delete_own"
  ON public.moonlight_opportunities FOR DELETE
  TO authenticated
  USING (
    (select auth.uid()) = user_id
    AND (select public.is_active_member((select auth.uid())))
  );

-- ============================================================================
-- 5. Moonlight Structured Service Runs (public.moonlight_service_runs)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.moonlight_service_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  opportunity_id uuid REFERENCES public.moonlight_opportunities(id) ON DELETE SET NULL,
  service_slug text NOT NULL CHECK (
    service_slug IN ('skill_audit', 'offer_builder', 'rate_modeler', 'bio_copy', 'icp_platforms', 'outreach_kit', 'safety_planner')
  ),
  input_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  output_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_moonlight_service_runs_user_service
  ON public.moonlight_service_runs (user_id, service_slug, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_moonlight_service_runs_opportunity
  ON public.moonlight_service_runs (opportunity_id);

ALTER TABLE public.moonlight_service_runs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.moonlight_service_runs FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.moonlight_service_runs TO authenticated;
GRANT ALL ON public.moonlight_service_runs TO service_role;

DROP POLICY IF EXISTS "moonlight_service_runs_select_own" ON public.moonlight_service_runs;
CREATE POLICY "moonlight_service_runs_select_own"
  ON public.moonlight_service_runs FOR SELECT
  TO authenticated
  USING (
    (select auth.uid()) = user_id
    AND (select public.is_active_member((select auth.uid())))
  );

DROP POLICY IF EXISTS "moonlight_service_runs_insert_own" ON public.moonlight_service_runs;
CREATE POLICY "moonlight_service_runs_insert_own"
  ON public.moonlight_service_runs FOR INSERT
  TO authenticated
  WITH CHECK (
    (select auth.uid()) = user_id
    AND (select public.is_active_member((select auth.uid())))
  );

DROP POLICY IF EXISTS "moonlight_service_runs_delete_own" ON public.moonlight_service_runs;
CREATE POLICY "moonlight_service_runs_delete_own"
  ON public.moonlight_service_runs FOR DELETE
  TO authenticated
  USING (
    (select auth.uid()) = user_id
    AND (select public.is_active_member((select auth.uid())))
  );
