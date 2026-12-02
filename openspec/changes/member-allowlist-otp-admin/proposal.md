# Proposal

## Why

BlueChip CareerOS memberships are sold privately rather than through self-serve public checkout, yet the application currently allows anyone to register with an open sign-up page and password, keeps users signed in indefinitely even if paused, lacks membership status or renewal dates in the admin console, and exposes outdated multi-tier pricing and labels. Introducing an admin-curated member allowlist, passwordless 6-digit email OTP sign-in, immediate per-action access enforcement, an extensible admin membership console, and unified `BlueChip Member` branding aligns authentication and operations with how memberships are actually sold and managed.

## What Changes

- Introduce an admin-managed **Approved Member List** storing normalized lowercase/trimmed emails, membership status (`Active`, `Paused`, or `Expired`), optional access end date, and internal notes (batch year, referral, etc.), seeded initially with `deeparajan890@gmail.com` as an active admin.
- **BREAKING:** Remove open `/signup` registration and password-based sign-in; replace `/login` with an email-only 6-digit OTP verification flow where only active members on the approved list receive codes, first-time approved users auto-provision and complete onboarding themselves, and inactive/unlisted emails receive a reserved-access message without sending an OTP email.
- Enforce **immediate access lockout** across every server call, API route, protected route navigation, and RLS-backed data query so paused or expired members are signed out on their next interaction with a clear paused or renewal notice.
- Refactor `/admin` from flat top tabs into a **modular sidebar Admin Workspace** (built to accommodate future Courses, Lessons, and Live Classes modules) featuring a merged `Memberships` management screen (Active/Paused/Expired counts, name/email search, one-click pause/reactivate, expiry presets and custom dates, single-add dialog, bulk CSV/Excel/paste import with validation and deduplication preview, plus admin role management and coaching telemetry) alongside `Overview`, `Missions`, and `AI Usage`.
- **BREAKING:** Remove the `/pricing` route (`Challenger` ₹6,999, `Champion` ₹19,999, `Legend` ₹79,999) and retire `L1`/`L2`/`L3` tier selectors and `Diamond Member` / plan tier badges across the app in favor of a single `BlueChip Member` identity, while preserving XP progression levels and the separate `/career` workspace.

## Capabilities

### New Capabilities
- `member-allowlist`: Admin-curated email allowlist with automatic normalization, `active`/`paused`/`expired` status, optional end dates, notes, initial admin bootstrap, single creation, and validated/deduplicated batch spreadsheet and text import.
- `otp-auth`: Passwordless email-only 6-digit OTP sign-in gated by active allowlist status, automatic first-login account provisioning with self-service onboarding, persistent device sessions, and removal of open signup and password authentication.
- `access-enforcement`: Real-time per-request, RLS-level, and route-level verification of active membership status and end date that immediately signs out and redirects paused or expired members with status-specific messaging.
- `admin-workspace`: Extensible sidebar-based admin console merging allowlist membership management with coaching telemetry and admin role controls while retaining `Overview`, `Missions`, and `AI Usage` and reserving navigation slots for future course and live-class management.
- `unified-membership`: Removal of the `/pricing` page and legacy plan/tier nomenclature (`Challenger`, `Champion`, `Legend`, `L1`–`L3`, `Diamond Member`) in favor of `BlueChip Member` labeling across navigation, dashboard, courses, community, profile, events, and admin.

### Modified Capabilities
<!-- No existing specs exist under openspec/specs/ -->

## Impact

- **Database & Auth (`packages/supabase`):** New migration adding `approved_members`, email normalization/expiry helpers, RLS active-member enforcement, and `deeparajan890@gmail.com` admin seed + `handle_new_user()` role provisioning; Supabase Auth dashboard settings updated to disable open signup, render `{{ .Token }}` in the OTP email template, and configure production SMTP.
- **Routes & UI (`apps/cmdos/src/routes` & `src/components`):** Removal of `signup.tsx` and `_authenticated/pricing.tsx`; rewrite of `login.tsx`, `_authenticated.tsx`, and `_authenticated/admin*.tsx`; label updates across `AppShell.tsx`, `index.tsx`, `profile.tsx`, `community.tsx`, `courses.tsx`, `courses.$slug.tsx`, `events.tsx`, and `packages/shared/src/courses.ts`.
- **Server Functions, API Routes & Packages:** Updates to `auth-middleware.ts`, `api/ai/chat.ts`, `me.functions.ts`, `admin.functions.ts`, and `router.tsx`; addition of a client/server spreadsheet parser dependency in `apps/cmdos/package.json` for `.xlsx`/`.xls` batch imports.
