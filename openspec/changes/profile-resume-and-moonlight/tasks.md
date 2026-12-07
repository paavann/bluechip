# Tasks

## 1. Database Schema, Private Storage & Supabase Types

- [x] 1.1 Create SQL migration in `packages/supabase/supabase/migrations/` adding the private `resumes` Storage bucket (10 MB PDF limit), Storage RLS policies scoped to `${user_id}/...` and `public.is_active_member`, and tables `public.member_resumes`, `public.moonlight_profiles`, `public.moonlight_opportunities`, and `public.moonlight_service_runs` with `set_updated_at` triggers and active-member RLS; verify SQL applies cleanly via Supabase migration check (`supabase db reset` or `supabase migration list`).
- [x] 1.2 Update `packages/supabase/src/types.ts` with table types for `member_resumes`, `moonlight_profiles`, `moonlight_opportunities`, and `moonlight_service_runs`; verify `pnpm --filter @bluechip/supabase typecheck` passes.

## 2. Shared Domain Modules (`@bluechip/shared`) & Unit Tests

- [x] 2.1 Create `packages/shared/src/profile-resume.ts` and export `./profile-resume` in `packages/shared/package.json` and `packages/shared/src/index.ts`, defining `ProfileResumeSummary`, storage-path ownership validation, contact-PII redaction helper for prompts, and deterministic summary fallback, alongside unit tests in `packages/shared/tests/profile-resume.test.ts`; verify `node --test packages/shared/tests/profile-resume.test.ts` passes.
- [x] 2.2 Create `packages/shared/src/moonlight.ts` and export `./moonlight` in `packages/shared/package.json` and `packages/shared/src/index.ts`, defining Moonlight calibration types/enums, the 9-service catalog (`MOONLIGHT_SERVICES`), default 30-day sprint step helpers, and pure context formatters, alongside unit tests in `packages/shared/tests/moonlight.test.ts`; verify `node --test packages/shared/tests/moonlight.test.ts` passes.
- [x] 2.3 Update `packages/shared/src/resume-studio.ts` (replace strict zero-storage-everywhere banner copy with accurate opt-in storage notice) and `packages/shared/src/copilots.ts` (register `"moonlight-coach"` metadata); verify `pnpm --filter @bluechip/shared typecheck && pnpm --filter @bluechip/shared lint` and existing `packages/shared/tests/` pass.

## 3. Profile Resume Server Functions, Cross-App Reuse & Resume Studio Backend

- [x] 3.1 Create `apps/cmdos/src/lib/profile-resume.functions.ts` and client upload helper (`uploadProfileResumePdf` reusing `extractResumeFromPdfFile` + Supabase Storage upload) supporting `getProfileResume`, `saveProfileResume` (ownership validation, `generateAiObject` summary extraction with deterministic fallback, cleanup of replaced PDFs), `getProfileResumeDownloadUrl` (60s signed URL), and `deleteProfileResume` (purging Storage file + DB row) under `requireSupabaseAuth`, plus unit tests in `apps/cmdos/tests/profile-resume.test.ts`; verify `node --test apps/cmdos/tests/profile-resume.test.ts` passes.
- [x] 3.2 Update `apps/cmdos/src/lib/me.functions.ts` (`MeData` includes lightweight saved-resume status/metadata), `apps/cmdos/src/lib/resume-studio.functions.ts` & `apps/cmdos/src/lib/resume-studio-helpers.ts` (support `useProfileResume: boolean` loading `member_resumes` server-side under existing IST daily quota and 50-Coin unlock rules), and `apps/cmdos/src/routes/api/ai/chat.ts` (hydrate copilot prompts with `member_resumes.structured_summary` server-side); verify `apps/cmdos/tests/resume-studio.test.ts` passes and `pnpm --filter @bluechip/cmdos typecheck` succeeds.

## 4. Profile UI & Resume Studio Reuse UX

- [ ] 4.1 Add the `"My Resume"` attachment and management card to `apps/cmdos/src/routes/_authenticated/profile.tsx` supporting PDF upload, parsed summary preview (roles, skills, highlights, page/word count, timestamp), short-lived download, replacement, and delete confirmation, and update Profile Quick Links; verify UI flows for upload, download, replace, and delete work cleanly in the browser.
- [ ] 4.2 Update `apps/cmdos/src/routes/_authenticated/resume-studio.tsx` with a one-click `"Use my Profile Resume"` loader, an optional `"Save to Profile"` action after ad-hoc uploads, and the updated opt-in storage notice; verify running a check via Profile Resume works and ad-hoc PDF uploads do not overwrite the saved Profile Resume unless opted in.

## 5. Moonlight Server Functions, Prompt Builders & Contextual Chat

- [x] 5.1 Create `apps/cmdos/src/lib/moonlight-helpers.ts` with Zod schemas for calibration, Opportunity Radar (`6-10` pathways), and the 7 Launch Studio services (`skill_audit`, `offer_builder`, `rate_modeler`, `bio_copy`, `icp_platforms`, `outreach_kit`, `safety_planner`), anti-fabrication/non-legal prompt builders combining redacted Profile Resume + `profiles` + `career_scores` + `career_proofs` + `revenue_sessions` + `user_courses` + calibration, and unit tests in `apps/cmdos/tests/moonlight.test.ts`; verify `node --test apps/cmdos/tests/moonlight.test.ts` passes.
- [x] 5.2 Create `apps/cmdos/src/lib/moonlight.functions.ts` implementing `getMoonlightWorkspace`, `saveMoonlightCalibration`, `runOpportunityRadar` (preserving `is_saved` pathways across runs), `runMoonlightService`, `toggleSaveOpportunity`, and `toggleMoonlightSprintStep` under `requireSupabaseAuth`, unlimited active-member access, and zero writes to `career_scores` or `xp_events`; verify `pnpm --filter @bluechip/cmdos typecheck` passes.
- [ ] 5.3 Extend `apps/cmdos/src/routes/api/ai/chat.ts` to accept optional `moonlightOpportunityId` for `copilotSlug === "moonlight-coach"`, appending sanitized Profile Resume, CPI signals, Career Proofs, Moonlight Calibration, and selected opportunity/service-run context to the system prompt, and update `apps/cmdos/src/routes/_authenticated/ai/index.tsx` and `$slug.tsx` to link/redirect `"moonlight-coach"` into `/moonlight?tab=chat`; verify SSE streaming and `ai_conversations` persistence in the browser.

## 6. Moonlight Navigation & Workspace UI

- [ ] 6.1 Add `Moonlight` under the `Convert` group in `apps/cmdos/src/components/layout/AppShell.tsx` and implement `apps/cmdos/src/routes/_authenticated/moonlight.tsx` (with modular subcomponents in `apps/cmdos/src/components/moonlight/`) featuring the top Context & Calibration Bar (with inline Profile Resume attachment when absent) and four views: **Discover** (Opportunity Radar + Skill Monetization Audit), **Launch Studio** (Offer & Package Builder, Rate & Income Modeler, Side-Hustle Bio & Copy, Buyer & Platforms, Outreach & Proposal Kit, Day-Job Safety & Weekly Planner with non-legal disclaimer), **Saved Paths & 30-Day Tracker**, and **Coach Chat**; verify TanStack Router generates `routeTree.gen.ts` cleanly and all views persist state across reloads.

## 7. Monorepo Verification

- [ ] 7.1 Run `pnpm typecheck`, `pnpm lint`, `pnpm build`, and the full unit test suites (`packages/shared/tests/*.test.ts` and `apps/cmdos/tests/*.test.ts`) from the monorepo root, confirming zero errors across packages and Cloudflare Worker build output.
