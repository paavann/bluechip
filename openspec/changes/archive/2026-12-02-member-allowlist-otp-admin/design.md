# Design

## Context

See `proposal.md` for motivation and `specs/` for behavioral contracts. Key constraints discovered in the existing codebase shape this implementation:

- `public.members` already exists in [20261202000000_initial_schema.sql](file:///home/pavan/proj/bluechip/bluechip/packages/supabase/supabase/migrations/20261202000000_initial_schema.sql) for the standalone access-code `/career` diagnostic workspace ([career-workspace.functions.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/career-workspace.functions.ts)).
- `public.profiles` stores display names and gamification stats without user emails, and `getLeaderboard()` allows authenticated reads across profiles.
- Server functions run `requireSupabaseAuth` ([auth-middleware.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/integrations/supabase/auth-middleware.ts)), which validates JWT signatures via `getClaims(token)` without querying database membership state; meanwhile [api/ai/chat.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/api/ai/chat.ts) authenticates separately via `getUser(token)`, and [courses.tsx](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/_authenticated/courses.tsx) queries `user_courses` directly from the browser via RLS.
- Currently [admin.tsx](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/_authenticated/admin.tsx) uses flat top tabs across `Overview`, `Diamond Clients`, `Users` (with `L1`/`L2`/`L3` tier controls), `Missions`, and `AI Usage`.

## Goals / Non-Goals

**Goals:**
- Keep email allowlist checks authoritative on the server, in database RLS, and in Supabase Auth without leaking member email lists to non-admin clients.
- Prevent unapproved callers from creating `auth.users` accounts or triggering OTP emails, even outside the web UI.
- Enforce pause/expiry lockout across server RPCs, streaming AI HTTP routes, direct RLS queries, and client route navigation.
- Consolidate `/admin` into a modular sidebar architecture ready for future Courses/Lessons and Live Classes modules.

**Non-Goals:**
- Implementing course authoring, lesson uploads, or live session scheduling UI/APIs (only reserving navigation and route architecture slots).
- Altering XP progression stages (`journey.tsx`) or the standalone access-code `/career` diagnostic flow.
- Replacing Supabase Auth with a custom session store or third-party auth provider.

## Decisions

### 1. Separate `public.approved_members` Table Instead of Extending `public.members` or `public.profiles`
- **Choice:** Create `public.approved_members` (`id uuid PK`, `email text UNIQUE NOT NULL`, `display_name text`, `status public.membership_status NOT NULL DEFAULT 'active'`, `expires_at timestamptz`, `note text NOT NULL DEFAULT ''`, `user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL`, `created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL`, `created_at`, `updated_at`) with a trigger/check enforcing `email = lower(btrim(email))`, plus an enum `membership_status ('active', 'paused', 'expired')`.
- **Rationale:** Avoids colliding with `/career`'s `public.members` table and prevents exposing member email addresses through `profiles` leaderboard reads. Effective status (`paused`, `expired`, `active`) is evaluated dynamically against `expires_at` (`status = 'active' AND (expires_at IS NULL OR expires_at > now())`).
- **Alternatives considered:** Adding `email` and `status` directly to `profiles` would fail for admin-preapproved members who have never signed in yet (`profiles.id` requires an `auth.users` FK).

### 2. Server-Prechecked OTP + Closed Public Signup + `admin.createUser` Lazy Provisioning
- **Choice:**
  1. Disable public self-signup (`Allow new users to sign up = OFF`) in Supabase Auth settings and remove `/signup`.
  2. In `requestLoginOtp` server function (`apps/cmdos/src/lib/auth.functions.ts`), normalize the submitted email, verify an effectively `active` `approved_members` record exists (using `supabaseAdmin`), lazily provision `auth.users` via `supabaseAdmin.auth.admin.createUser({ email, email_confirm: true })` on a member's first login attempt if `user_id` is null, ensure the user is unbanned, and call `signInWithOtp({ email, options: { shouldCreateUser: false } })`.
  3. Browser verifies the 6-digit code via `supabase.auth.verifyOtp({ email, token, type: "email" })` (which hits `/auth/v1/verify` directly without needing a server-stored PKCE `code_verifier`) and persists the session in `localStorage`.
- **Rationale:** Stops unlisted/paused callers before any OTP email is generated, blocks direct public `/auth/v1/signup` and unprovisioned `/auth/v1/otp` calls at Supabase Auth, and keeps bulk CSV/Excel imports fast (pure SQL upserts into `approved_members`, zero Auth API loops during import).
- **Alternatives considered:** Using a Postgres `Before User Created` Auth Hook with public signups left enabled still lets paused existing users trigger OTP emails directly on `/auth/v1/otp` unless also paired with Auth banning; closing public signup + server gating covers both new and returning users cleanly.

### 3. Bootstrap `deeparajan890@gmail.com` in Migration & Trigger
- **Choice:** Seed `deeparajan890@gmail.com` in `approved_members` as `active` with `expires_at = NULL`, backfill `user_roles` (`'admin'`) and `approved_members.user_id` if already in `auth.users`, and update `handle_new_user()` so any matching `approved_members` row is linked by normalized email (`user_id = NEW.id`) and `deeparajan890@gmail.com` always receives `'admin'` role.
- **Rationale:** Guarantees zero chicken-and-egg admin lockout on a fresh or existing database.

### 4. Four-Layer Immediate Lockout Enforcement ("Every Click")
- **Choice:** Enforce membership across four boundaries:
  1. **Supabase Auth lock on Admin action:** When an admin pauses/expires a linked user, immediately call `supabaseAdmin.auth.admin.updateUserById(userId, { ban_duration: "876600h" })` (and `"none"` on reactivation).
  2. **Server middleware & API routes:** `requireSupabaseAuth` (and `api/ai/chat.ts`) calls a shared server helper using `supabaseAdmin` to verify `user_roles` (admins exempt from expiry/pause lockout) or active non-expired `approved_members` row for `(user_id, email)`, throwing deterministic coded errors (`__BLUECHIP_AUTH__:MEMBERSHIP_PAUSED` / `__BLUECHIP_AUTH__:MEMBERSHIP_EXPIRED`).
  3. **Database RLS:** Add `public.is_active_member(_user_id uuid)` (`SECURITY DEFINER`) and require it on authenticated table policies (including `user_courses` read directly by the browser in `courses.tsx`).
  4. **Client navigation + global error interceptor:** `_authenticated.tsx` runs a fresh `checkAccess` check on route transitions (`staleTime: 0` on membership check), and a global `QueryCache`/`MutationCache` error handler in `router.tsx` catches `MEMBERSHIP_PAUSED` / `MEMBERSHIP_EXPIRED` from any action, calls `supabase.auth.signOut()`, clears queries, and navigates to `/login?reason=paused|expired` showing `"Your membership is currently paused. Please contact administration."` or `"Your membership has expired and needs renewing. Please contact administration."`.
- **Rationale:** JWTs remain valid for up to an hour unless checked on every request; checking both server RPCs and route transitions ensures the member's very next click triggers immediate logout without relying solely on JWT expiration.
- **Alternatives considered:** Client polling alone leaves direct API/RLS endpoints open; server middleware alone misses purely local route switches or direct browser Supabase queries.

### 5. Sidebar Admin Workspace & Dynamic Spreadsheet Import
- **Choice:** Refactor `admin.tsx` into a persistent left-sidebar shell driven by an extensible `ADMIN_MODULES` config (`Memberships`, `Overview`, `Missions`, `AI Usage`, plus `Courses & Lessons` and `Live Classes` marked as planned/upcoming slots). Merge `Clients` telemetry + `Users` XP/admin-role tools + Allowlist management under `Memberships`, remove `L1`/`L2`/`L3` controls, and compute expiry presets (`+90 days`, `+6 months`, `+1 year`) anchored to end-of-day (`23:59:59Z` or end of chosen UTC/IST day) via shared date helper. Dynamically import `read-excel-file` (paired with a custom RFC-4180 CSV/paste parser) inside the Batch Import dialog so regular app pages carry zero spreadsheet parser bundle weight.
- **Rationale:** Cleanly separates upcoming LMS modules into sibling routes/config entries without forcing UI rewrites later, while keeping initial page bundles fast.
- **Alternatives considered:** Adding full `xlsx` (SheetJS) to the main bundle adds unnecessary client bundle size and licensing complexity compared to dynamically loading `read-excel-file` for `.xlsx`/`.xls` files.

### 6. Unified `BlueChip Member` Labels Without Breaking Legacy `profiles.tier` Column
- **Choice:** Delete `apps/cmdos/src/routes/_authenticated/pricing.tsx`, strip `tier` from admin mutation schemas (`adminAdjustUser`) and UI displays (`Overview`, `Users`, `AppShell`, `index`, `profile`, `community`, `courses`, `courses.$slug`, `events`), and replace membership tier badges with `"BlueChip Member"`. Keep the existing `profiles.tier` DB column temporarily intact (unused/defaulted) in SQL to avoid breaking live queries during rolling deployment.
- **Rationale:** Decouples UI/API retirement from destructive column drops, making rollback safe.

## Risks / Trade-offs

- **Supabase built-in SMTP rate limit & Magic Link template** -> Default Supabase projects only deliver a few auth emails/hour and send clickable Magic Links unless customized. Mitigation: Document and update **Authentication -> Email Templates -> Magic Link** to display `{{ .Token }}` and configure custom SMTP (Resend/Postmark/SES) before production rollout.
- **Extra DB read per authenticated serverFn/API request** -> Checking `approved_members` on every request adds one indexed PK/UUID lookup per RPC (~1–3 ms inside Supabase). Mitigation: Index `approved_members (user_id)` and `approved_members (email)`, and run membership check in parallel or single lightweight query inside `requireSupabaseAuth`.
- **OTP abuse against an already-active member email** -> Repeatedly clicking "Send code" on someone else's active email hits Supabase's 60-second per-user OTP cooldown. Mitigation: Surface Supabase's rate-limit wait message cleanly on step 1 and enforce single active code entry UX with cooldown indicator.
- **Clock/timezone ambiguity on `expires_at`** -> A member given access "until Dec 31" expects end-of-day access, not midnight start. Mitigation: Store preset/custom calendar dates as end-of-day IST (`23:59:59+05:30`, consistent with existing India-focused copy) so access includes the entire chosen calendar day.

## Migration Plan

1. Apply new SQL migration `packages/supabase/supabase/migrations/20261202000001_allowlist_access_enforcement.sql` creating `membership_status`, `approved_members`, normalization trigger, `is_active_member()`, updated `handle_new_user()`, RLS policy updates, and `deeparajan890@gmail.com` admin seed.
2. Update `packages/supabase/src/types.ts` to include `approved_members`, `membership_status`, and `is_active_member`.
3. Update Supabase Dashboard Auth settings (`Allow new users to sign up = OFF`, Magic Link template rendering `{{ .Token }}`, and production SMTP).
4. Deploy updated `apps/cmdos` application (`pricing.tsx` and `signup.tsx` removed).
5. **Rollback:** If auth migration hits an unexpected SMTP issue, temporarily re-enable signup/password or adjust Auth template in Supabase Dashboard while keeping `approved_members` data intact (`profiles.tier` remains non-destructively preserved).
