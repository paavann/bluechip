-- AI Daily Briefings per-IST-day cache & refresh-allowance table (@bluechip/supabase)
-- Caches one structured briefing + AI Strategist payload per user per Asia/Kolkata calendar day
-- and caps manual refreshes at 1 per IST day via server-only service_role writes.

CREATE TABLE IF NOT EXISTS public.user_briefings (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  ist_date date NOT NULL DEFAULT ((now() AT TIME ZONE 'Asia/Kolkata')::date),
  payload jsonb NOT NULL,
  refresh_count integer NOT NULL DEFAULT 0,
  model_id text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT user_briefings_pkey PRIMARY KEY (user_id, ist_date),
  CONSTRAINT user_briefings_refresh_count_check CHECK (refresh_count >= 0 AND refresh_count <= 1)
);

DROP TRIGGER IF EXISTS trg_user_briefings_updated_at ON public.user_briefings;
CREATE TRIGGER trg_user_briefings_updated_at
  BEFORE UPDATE ON public.user_briefings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.user_briefings ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.user_briefings FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.user_briefings TO authenticated;
GRANT ALL ON public.user_briefings TO service_role;

DROP POLICY IF EXISTS "user_briefings_select_own" ON public.user_briefings;
CREATE POLICY "user_briefings_select_own"
  ON public.user_briefings FOR SELECT
  TO authenticated
  USING (
    (select auth.uid()) = user_id
    AND (select public.is_active_member((select auth.uid())))
  );
