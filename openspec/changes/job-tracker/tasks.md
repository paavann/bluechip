# Tasks

## 1. Database Migration & Supabase Types

- [x] 1.1 Create `packages/supabase/supabase/migrations/20261202000002_job_tracker_v2.sql` migrating `public.job_stage` to `('saved', 'applied', 'interview', 'offer', 'closed')` with default `'saved'`, remapping existing `jobs` rows (`wishlist` -> `saved`, `phone_screen`/`final_round` -> `interview`) while preserving prior round context in `stage_history` and `notes_log`, adding `xp_awarded_stages public.job_stage[]` backfilled from `stage_history` and current `stage`, and adding an atomic stage-XP claim RPC; verify migration applies cleanly in Supabase and existing rows migrate without losing round context
- [x] 1.2 Update [types.ts](file:///home/pavan/proj/bluechip/bluechip/packages/supabase/src/types.ts) with the five-value `job_stage` enum, `xp_awarded_stages` column on `jobs`, and atomic stage-XP RPC signature; verify `pnpm --filter @bluechip/supabase typecheck` passes with zero errors

## 2. Shared Domain Utilities & Tests

- [x] 2.1 Create `packages/shared/src/jobs.ts` defining canonical `JOB_STAGES`, `JOB_STAGE_LABELS`, `LEGACY_STAGE_MAP`, `JOB_SOURCES` with colour tag styles and legacy source mapping, `detectSourceFromUrl`, `normalizeJobUrl`, `normalizeCompanyRole`, `findDuplicateJobs`, `toLocalDateIso`, and `getFollowUpStatus`; verify exports build and typecheck cleanly via `pnpm --filter @bluechip/shared typecheck`
- [x] 2.2 Add unit tests in `packages/shared/tests/jobs.test.ts` covering URL normalization (tracking params, fragments, trailing slashes, retained ID query params), active vs closed repeat matching, URL hostname source auto-detection, legacy source/stage mapping, and local-date follow-up status (`upcoming`, `today`, `overdue`, and `closed` suppression); verify all cases pass via `node --test`

## 3. Server Functions & Best-Effort URL Metadata Extraction

- [x] 3.1 Update [jobs.functions.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/jobs.functions.ts) (`STAGES`, `STAGE_LABELS`, default `"saved"`, optional `outcome` validation in `jobInput`, atomic one-time per-job XP awarding in `createJob` and `moveJobStage`, and legacy `stage_history` fallback) and update `jobs_interview` aggregation in [admin.functions.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/admin.functions.ts); verify `pnpm --filter @bluechip/cmdos typecheck` passes and moving a card back and forth awards stage XP only once per job
- [ ] 3.2 Implement SSRF-guarded `extractJobFromUrl` server function and pure HTML/`JobPosting` JSON-LD extraction helper (scheme/IP/private-host validation, manual redirect re-checks, 4.5s timeout, 512 KB cap, 20,000-char text cap, non-throwing fallback response) with unit tests covering SSRF host blocking and metadata parsing; verify tests pass via `node --test`

## 4. Job Tracker Board, Quick Capture & Mobile UI

- [ ] 4.1 Update `NewJobPanel` in [jobs.tsx](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/_authenticated/jobs.tsx) with quick-pick source chips (`LinkedIn`, `Indeed`, `IIM Jobs`, `Naukri`, `Company Career Websites`, `Recruiter Headhunts`, `Executive Referrals`, `Other`), automatic URL hostname source selection, best-effort `"Auto-fill from URL"` action with calm manual fallback, live two-tier repeat-job warning (`Open existing` / `Add anyway` for active matches, informational notice for `Closed` matches), and default `Saved` stage; verify quick capture, autofill fallback, and both duplicate tiers in browser
- [ ] 4.2 Update cards, KPIs, and `JobDetailPanel` in [jobs.tsx](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/_authenticated/jobs.tsx) to render source colour tags, editable source and optional `Closed` `outcome` selector (`Offer accepted`, `Declined`, `Rejected`, `Cancelled`) in details, separate stage-duration dot and local-date colour-coded follow-up badge (`green` upcoming, `amber` due today, `red` overdue, suppressed on `Closed`), preserved `notes`/`notes_log`, and `Offer` celebration copy gated on `res.xp > 0`; verify local-date follow-up colours and repeat-move celebration behavior in browser
- [ ] 4.3 Implement responsive pipeline layouts in [jobs.tsx](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/_authenticated/jobs.tsx): 5-column flexible desktop grid (`>= 1024px`) with stage-to-stage drag-and-drop, column drop highlights, optimistic updates, urgency/recency sorting, and accessible move controls, plus `< 1024px` stage tabs with counts, full-width cards, tap-friendly stage move menus, and single-column stacked drawer layouts; verify desktop (`>= 1280px`) DnD and phone (`390px`) stage-tab views work with zero horizontal overflow

## 5. End-to-End Integration & Build Verification

- [ ] 5.1 Run `pnpm turbo typecheck`, `pnpm turbo build`, `node --test`, and ESLint across all modified and new files confirming zero errors, and run a headless browser smoke pass covering job creation with source chips/URL autofill, active and closed repeat warnings, desktop drag-and-drop and mobile stage tabs, one-time XP awarding across back-and-forth stage moves, local-date follow-up colours, and `Closed` outcome editing
