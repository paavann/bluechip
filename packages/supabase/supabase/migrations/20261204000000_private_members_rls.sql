-- Feature 4.1 Privacy Hardening: Restrict member profile reads so members can only view
-- their own profile (while admins retain overview access).

DROP POLICY IF EXISTS "profiles_select_authenticated" ON public.profiles;
CREATE POLICY "profiles_select_authenticated"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (
    (
      id = (select auth.uid())
      AND (select public.is_active_member((select auth.uid())))
    )
    OR (select public.has_role((select auth.uid()), 'admin'))
  );
