# Design

## Context

See `proposal.md` for motivation and [spec.md](file:///home/pavan/proj/bluechip/bluechip/openspec/changes/job-tracker/specs/job-tracker/spec.md) for behavioral requirements. Key codebase constraints shape this design:

- `public.jobs` in [20261202000000_initial_schema.sql](file:///home/pavan/proj/bluechip/bluechip/packages/supabase/supabase/migrations/20261202000000_initial_schema.sql) uses a PostgreSQL enum `public.job_stage` (`wishlist`, `applied`, `phone_screen`, `interview`, `final_round`, `offer`, `closed`) with default `'wishlist'`, free-text `source`, an unused `outcome text` column, and `stage_history jsonb`.
- Stage XP rewards (`applied: 30`, `interview: 50`, `offer: 100`) are awarded via `public.award_xp` in [jobs.functions.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/jobs.functions.ts), logging `'job_stage:<stage>'` into `public.xp_events` without a `job_id`.
- [admin.functions.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/admin.functions.ts) aggregates member pipeline stats using `["interview", "final_round"].includes(j.stage)`.
- The app runs on Cloudflare Workers ([wrangler.jsonc](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/wrangler.jsonc)) via TanStack Start / Nitro, so server-side URL extraction must operate purely with standard `fetch` (no headless Chromium) and strict SSRF protections.
- [jobs.tsx](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/_authenticated/jobs.tsx) currently computes `today` with UTC `toISOString().slice(0, 10)`, uses fixed `w-72` scrolling columns on all viewports, and has no drag-and-drop dependency in [package.json](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/package.json).

## Goals / Non-Goals

**Goals:**
- Migrate the 7-stage Postgres enum cleanly to 5 stages (`saved`, `applied`, `interview`, `offer`, `closed`) without losing legacy round context.
- Enforce per-job, per-stage one-time XP awarding atomically on the server so concurrent or repeated stage moves never double-award points.
- Provide instant hostname-based source detection, client-side duplicate detection, and local-calendar-date follow-up status via pure unit-tested shared helpers.
- Support SSRF-safe, best-effort public career-page metadata extraction without degrading UX when major job boards block automated fetches.
- Deliver a responsive UI with 5-column stage-to-stage drag-and-drop at `>= 1024px` and stage-tabbed full-width cards with tap-friendly menus below `1024px`.

**Non-Goals:**
- Implementing Section 3 resume-tailoring copilot integrations (only keeping `jd_text` cleanly persisted on `jobs`).
- Integrating third-party paid scraping APIs or headless browsers to bypass LinkedIn, Naukri, Indeed, or IIM Jobs bot protection.
- Supporting manual drag-and-drop card ordering within a column (`sort_order`).
- Modifying global navigation in `AppShell.tsx` outside `/jobs`.

## Decisions

### 1. Five-Stage Postgres Enum Migration & Legacy Context Preservation
- **Choice:** In a new SQL migration, create a temporary `public.job_stage_v2` enum (`'saved'`, `'applied'`, `'interview'`, `'offer'`, `'closed'`), update existing `jobs` rows in-place during the type conversion (`wishlist` -> `saved`, `phone_screen` / `final_round` -> `interview`), remap `stage_history` stage strings to canonical names while preserving a `legacy_stage` annotation (and prepending a migration note to `notes_log` for rows previously in `phone_screen` or `final_round`), set the column default to `'saved'`, swap and rename `job_stage_v2` -> `job_stage`, and expose the existing `outcome` column (`Offer accepted`, `Declined`, `Rejected`, `Cancelled`) in `JobDetailPanel` and `jobInput`.
- **Rationale:** Keeps the database enum strongly typed and clean (`5` canonical values) while ensuring no member loses visibility into whether an existing card was in phone screen or final round.
- **Alternatives considered:** Leaving all 7 enum values in Postgres and hiding two in TypeScript invites drift across SQL queries, admin telemetry, and future analytics.

### 2. Per-Job One-Time XP Tracking (`xp_awarded_stages`)
- **Choice:** Add `xp_awarded_stages public.job_stage[] NOT NULL DEFAULT '{}'::public.job_stage[]` to `public.jobs`, backfilled in migration from `stage_history` (mapping `phone_screen`/`final_round` -> `interview` and `wishlist` -> `saved`) plus the job's current `stage`. In `createJob` and `moveJobStage`, claim XP via an atomic conditional update (matching `id`, `user_id`, and `NOT (target_stage = ANY(xp_awarded_stages))` via a Postgres helper/RPC or conditional update returning the updated row) before calling `award_xp`. Guard the `Offer` celebration banner in `jobs.tsx` to display `+100 XP` only when `res.xp > 0`.
- **Rationale:** `xp_events` has no `job_id` column and is append-only; storing `xp_awarded_stages` on the job row guarantees the reward belongs to that job and eliminates double-click / concurrent-request race conditions. Strict per-stage rewarding (`applied: 30`, `interview: 50`, `offer: 100`) matches the product rule without inflating XP when importing historical late-stage jobs.
- **Alternatives considered:** Adding a `job_id` column to `xp_events` and querying it on every move cannot retroactively protect existing jobs whose historical `xp_events` lack `job_id`, and still requires concurrency locking.

### 3. Shared Pure Domain Helpers (`packages/shared/src/jobs.ts`)
- **Choice:** Extract pure constants and functions into `packages/shared/src/jobs.ts` (covered by `node --test`):
  - `JOB_STAGES` (`saved`, `applied`, `interview`, `offer`, `closed`), `JOB_STAGE_LABELS`, and `LEGACY_STAGE_MAP`
  - `JOB_SOURCES` (`LinkedIn`, `Indeed`, `IIM Jobs`, `Naukri`, `Company Career Websites`, `Recruiter Headhunts`, `Executive Referrals`, `Other`), colour token metadata per source, and `normalizeJobSource` (mapping legacy `"Referral"`, `"Company website"`, `"Recruiter"` smoothly)
  - `detectSourceFromUrl(url)` for instant client-side hostname matching (`linkedin.com`, `iimjobs.com`, `naukri.com`, `indeed.*`, fallback `Company Career Websites` for valid external URLs)
  - `normalizeJobUrl(url)` (lowercases host, strips `www.`, protocol, trailing slash, URL fragment, and tracking params like `utm_*`, `trk*`, `refId`, `source` while retaining meaningful ID params like `jobId`, `gh_jid`, `lever-origin`) and `normalizeCompanyRole(company, role)` (trimmed, lowercased, collapsed whitespace)
  - `findDuplicateJobs(jobs, candidate)` returning `{ activeMatch, closedMatches }` for two-tier duplicate detection
  - `getFollowUpStatus(followUpDate, stage, todayIso)` and `toLocalDateIso(date)` for local-date urgency (`upcoming` -> green, `today` -> amber, `overdue` -> red, `none` when missing or `stage === 'closed'`).
- **Rationale:** Keeps URL matching, source mapping, duplicate detection, and IST/local-date math deterministic, shared between client and server, and trivially unit-tested without browser/DB mocks.

### 4. Best-Effort, SSRF-Guarded URL Metadata Extraction
- **Choice:** Add an authenticated server function `extractJobFromUrl({ url })` in `jobs.functions.ts` invoked from `NewJobPanel` via an `"Auto-fill from URL"` action (and quietly skipped/hinted for known walled portals `linkedin.com`, `naukri.com`, `indeed.*`, `iimjobs.com` so the form never looks broken). Validate `http:`/`https:` scheme only, reject IP literals, `localhost`, `.local`/`.internal` suffixes, and non-public hosts, disable automatic blind redirects (`redirect: "manual"` with re-validation up to 2 hops), enforce a `4.5s` timeout and `512 KB` body limit, and parse `schema.org/JobPosting` JSON-LD first, then OpenGraph / `<title>` metadata, returning a typed `{ extracted, blockedReason? }` result that never throws on external site failures.
- **Rationale:** Maximizes speed on Greenhouse/Lever/Ashby/company career pages within Cloudflare Worker limits while keeping security tight and manual fallback calm and instant.
- **Alternatives considered:** Adding a paid external scraping API increases operational cost and latency and still fails on login-gated LinkedIn posts.

### 5. Responsive Board Layout & Zero-Dependency Drag-and-Drop
- **Choice:**
  - **Desktop (`>= 1024px`, `lg:grid lg:grid-cols-5`):** Display all 5 stages side by side without horizontal scrolling. Implement native HTML5 Drag and Drop (`draggable`, `onDragStart`, `onDragOver`, `onDrop`) across columns with drop-zone highlighting and optimistic React Query cache updates (rolling back on error), alongside accessible compact quick-move actions on cards. Sort cards inside each column automatically (overdue/due-today follow-ups first, then `updated_at` descending).
  - **Phone & Narrow Viewports (`< 1024px`):** Render a horizontal 5-tab selector bar across the top showing stage label + count, a single full-width card list for the active stage, and a tap-friendly `"Move stage"` dropdown/action menu on each card. Stack 2-column and 3-column grids inside `NewJobPanel` and `JobDetailPanel` to `grid-cols-1` on narrow screens.
- **Rationale:** Switching at `lg` (`1024px`) aligns with `AppShell.tsx`'s sidebar breakpoint and prevents squeezed 5-column boards on tablets; native HTML5 DnD handles column-to-column stage moves cleanly with zero new bundle dependencies.

## Risks / Trade-offs

- **Postgres enum rewrite migration requires exclusive table lock briefly** -> `public.jobs` is small and single-tenant-scoped per user; execute the type swap cleanly inside one transaction and verify on Supabase before rollout.
- **HTML parsing regexes vs full DOM parser in Workers** -> Full DOM parsers like `jsdom` are heavy or incompatible in Cloudflare Workers. Mitigation: keep extraction focused on `<script type="application/ld+json">` JSON parsing and `<meta>` tag regex extraction + HTML entity decoding, with safe truncation at 20,000 characters.
- **Some company portals use client-side React/SPA rendering** -> Best-effort fetch returns empty metadata. Mitigation: surface the calm fallback message and focus the Role/JD fields immediately.
- **Browser drag-and-drop quirk on touch-enabled Windows/iPad devices** -> Keep explicit click-to-open and accessible move controls available even on `lg+` viewports, and use explicit tap controls below `1024px`.

## Migration Plan

1. Create and apply Supabase migration `packages/supabase/supabase/migrations/20261202000002_job_tracker_v2.sql` updating `job_stage`, migrating legacy stages + preserving round context, adding and backfilling `xp_awarded_stages`, and adding the atomic stage-move XP claim RPC (`claim_job_stage_xp` or `move_job_stage`).
2. Update `packages/supabase/src/types.ts` and add `packages/shared/src/jobs.ts` + unit tests.
3. Update server functions (`jobs.functions.ts`, `admin.functions.ts`) and UI (`jobs.tsx`).
4. Verify with `node --test`, `pnpm turbo typecheck`, `pnpm turbo build`, ESLint, and browser smoke tests on desktop and mobile viewports.
