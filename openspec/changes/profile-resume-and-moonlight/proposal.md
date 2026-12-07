# Proposal

## Why

Members want concrete, personalized ways to earn extra income ("moonlighting") based on their actual work history, skills, Career Power Index (CPI), and logged achievements—without re-uploading their resume each time or hitting a blank generic chat prompt. Adding an opt-in persistent resume to the user's profile (reused app-wide like a job board) and introducing a dedicated **Moonlight** workspace with structured discovery/launch services alongside a contextual chat companion turns CareerOS into an end-to-end side-income discovery and execution system.

## What Changes

- **Opt-in persistent Profile Resume (`profile-resume`):** Add a `"My Resume"` management card on `/profile` (plus inline upload shortcuts in `/moonlight` and `/resume-studio`) where members upload a text-selectable PDF resume once, store the PDF privately under per-user access control, and persist extracted text plus a structured resume summary (skills, roles, domains, tools, quantified highlights) in the database. Members can inspect, download, replace, or delete their saved resume at any time.
- **App-wide Resume reuse & Resume Studio alignment (**BREAKING** relative to unarchived `private-resume-studio` zero-storage-everywhere copy):** Automatically reuse the saved Profile Resume across **Moonlight**, **Resume Studio** (one-click `"Use Profile Resume"` prefill alongside ad-hoc PDF uploads), and **AI Copilots** (`/api/ai/chat`). Replace Resume Studio's blanket `"Zero-Storage Privacy Guarantee"` banner with clear opt-in storage wording distinguishing saved profile resumes from ad-hoc one-off checks.
- **New `Moonlight` sidebar section & workspace (`/moonlight`):** Add `Moonlight` under the `Convert` group in `AppShell.tsx`. Combine the member's saved Profile Resume, existing CareerOS telemetry (`profiles`, `career_scores`/CPI, `career_proofs`, `revenue_sessions`, `user_courses`), and new **Moonlight Calibration** inputs (weekly hours available, monthly side-income target, visibility comfort—stealth B2B vs. public brand, day-job/NDA constraints, preferred delivery formats).
- **Nine structured Moonlight discovery & launch services (`moonlight`):**
  - *Discover:* (1) **Opportunity Radar** (6–10 personalized earning paths across advisory, freelance consulting, coaching/mentoring, technical/domain audits, corporate workshops, digital assets, expert networks, etc.), (2) **Skill Monetization Audit** (highest-value skills in the resume plus small upskill gaps that unlock higher rates).
  - *Package & Price:* (3) **Offer & Package Builder** (3 sellable tiers: starter audit, fixed-scope sprint, monthly retainer), (4) **Rate & Income Modeler** (hourly/project/retainer pricing calibrated to experience, city, and `revenue` signals plus hours-to-goal math), (5) **Side-Hustle Bio & Page Copy** (consulting bio, LinkedIn Services blurb, positioning pitch).
  - *Sell & Execute:* (6) **Buyer (ICP) & Platform Finder** (target client profiles + curated external platforms/communities), (7) **Outreach & Proposal Kit** (warm network scripts, cold DMs, discovery call guide, and 1-page SOW grounded in `career_proofs`), (8) **Day-Job Safety & Weekly Planner** (NDA/conflict checklist + weekly time-blocking plan), (9) **Saved Paths & 30-Day Launch Tracker** (bookmark selected opportunities and track launch steps).
- **Contextual Moonlight Coach chat system (`moonlight`):** Integrate a persistent conversational coach inside `/moonlight` (backed by `ai_conversations` / `ai_messages` and `/api/ai/chat`) automatically hydrated with the member's Profile Resume, CPI breakdown, Career Proofs, Moonlight Calibration, and active selected opportunity.
- **Unlimited active-member access without CPI/Coin side effects:** Keep all Moonlight services and Moonlight Coach chat unlimited for active allowlist members (matching `/tools` and `/ai`), enforce `access-enforcement` everywhere, and leave `profiles.cpi_score`, `career_scores`, and `xp_events` untouched.

## Capabilities

### New Capabilities

- `profile-resume`: Opt-in persistent resume upload, private per-user PDF storage and structured resume parsing on `/profile`, management actions (download, replace, delete), and cross-app reuse across Moonlight, Resume Studio (updating its opt-in storage notice), and AI Copilots.
- `moonlight`: Side-income discovery and launch workspace (`/moonlight`) combining saved Profile Resume, existing CareerOS signals, and Moonlight Calibration into 9 structured interactive services, saved pathways with 30-day launch tracking, and a persistent contextual Moonlight Coach chat under active membership enforcement.

### Modified Capabilities

<!-- No canonical capability under `openspec/specs/` changes requirements (`access-enforcement` applies automatically to all new routes, buckets, and endpoints; `cpi-scoring` remains unchanged because Moonlight does not modify `career_scores` or `profiles.cpi_score`; `daily-briefings`, `admin-workspace`, `career-workspace`, and `unified-membership` remain unchanged). Note: unarchived sibling change `openspec/changes/private-resume-studio` is updated in implementation/UX where its blanket zero-storage banner and non-persistence copy are replaced by opt-in Profile Resume persistence and one-click loading in `/resume-studio`. -->

## Impact

- **Shared Domain (`packages/shared`):** Add `@bluechip/shared/profile-resume` and `@bluechip/shared/moonlight` exports (types, normalization/validation, Moonlight calibration constants, 9-service catalog metadata, prompt/context builders) plus unit tests in `packages/shared/tests/`.
- **Database & Storage (`packages/supabase`):** Add a new SQL migration creating a private Supabase Storage bucket (`resumes`) with per-user + active-member RLS policies, `public.member_resumes` (PDF storage path, filename, extracted text, structured profile summary), `public.moonlight_profiles` (calibration inputs), `public.moonlight_opportunities` (generated & saved earning pathways + 30-day sprint checklist), and `public.moonlight_service_runs` (persisted structured service outputs); regenerate `packages/supabase/src/types.ts`.
- **App Server & AI Layer (`apps/cmdos/src/lib` & `src/routes/api`):** Add `profile-resume.functions.ts` and `moonlight.functions.ts`; extend `resume-studio.functions.ts` and `api/ai/chat.ts` to read saved Profile Resume (and active Moonlight context when chatting as the Moonlight Coach) server-side while keeping PII hygiene and strict membership enforcement.
- **UI & Routes (`apps/cmdos/src/routes` & `src/components`):** Update `AppShell.tsx` (`Convert` -> `Moonlight`), update `profile.tsx` (`My Resume` upload/replace/delete/preview card), update `resume-studio.tsx` (`Use Profile Resume` loader + updated storage notice), and build `/moonlight` workspace (calibration drawer/bar, 9 structured service panels, saved paths tracker, and embedded Moonlight Coach chat) plus tests in `apps/cmdos/tests/`.
