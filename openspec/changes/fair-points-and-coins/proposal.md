# Proposal

## Why

Points (XP) and Career Coins are currently scattered across assigned missions, goal track tasks, foundation bonuses, course module toggles, and job stage transitions with inconsistent amounts, no coin history, no daily earning cap, and nothing to spend Coins on. Standardizing rewards around six real-progress career actions, adding a 250 XP / 50 Coins daily cap, launching a Coin Store with tangible benefits (Extra Resume Check credit and Streak Shield), and surfacing a bank-statement Transaction History tab on Profile makes the progression system fair, transparent, and habit-forming.

## What Changes

- **BREAKING — Canonical 6-action reward model and legacy reward retirement (5.1):** Replace variable XP/Coin payouts across missions (`/missions`, `completeMission`), goal track tasks (`GOAL_TRACKS`, `completeGoalMission`), foundation actions (`FOUNDATION_ACTIONS`, `completeFoundationAction`), and course modules (`COURSES`, `toggleModule`) with `0` XP / `0` Coins while keeping those checklists, courses, and `/admin/missions` CRUD operational. Award XP and Career Coins exclusively for six real-progress actions using IST (`Asia/Kolkata`) day/week windows:
  - **Add a Career Proof Point** (`saveCareerProof` insert only): `+25 XP`, `+5 Coins`, up to 3 times per IST day
  - **Submit a job application** (`jobs` reaching `applied` for the first time): `+30 XP`, `+5 Coins`, once per job (extending the unarchived `job-tracker` one-time stage reward with Coins)
  - **Reach the Interview stage** (`jobs` reaching `interview` for the first time): `+50 XP`, `+10 Coins`, once per job
  - **Get a formal job offer** (`jobs` reaching `offer` for the first time): `+100 XP`, `+25 Coins`, once per job
  - **Complete the Weekly Career Review** (`saveWeeklyReview` with non-empty reflection content): `+50 XP`, `+10 Coins`, once per IST Monday–Sunday week
  - **Complete a pillar check** (`runEngineAnalysis` via `EngineModal` on `/` returning a valid score; standalone `/career` remains separate): `+50 XP`, `+10 Coins`, once per pillar per IST week
- **Daily earning cap and polite limit feedback (5.2):** Enforce an independent daily maximum of `250 XP` and `50 Coins` per member per IST calendar day (clamping partial headroom on boundary actions). All tools continue saving and functioning normally once the cap is reached, while returning cap metadata so the UI politely informs the member that today's points limit has been reached.
- **Coin Store, Extra Resume Check credit, and IST login Streak + Streak Shield (5.3):**
  - Add a Coin Store (reachable from a dedicated `/store` route linked from the top bar Coin pill and Profile) where members spend earned Career Coins with zero real-money payments.
  - **Extra Resume Check (`50 Coins`):** Grants a `+1` consumable extra resume check credit/entitlement on top of the 2 free daily checks (exposed cleanly via DB/server helper for the separately-built resume check tool to consume).
  - **Streak Shield (`75 Coins`):** Maintain daily `streak_days` on authenticated app access once per IST day, and store purchased Streak Shields in reserve to automatically protect a member's streak across a 1-day login absence instead of resetting `streak_days` to `1`.
- **Full XP & Coin ledger and Profile Transaction History tab (5.4):** Extend the event ledger to record both XP deltas and Coin deltas (earnings, store purchases, Streak Shield auto-uses, and `adminAdjustUser` manual adjustments) with human-readable causes and exact timestamps, lock down direct client `award_xp` RPC execution to `service_role`, convert `/profile` to a tabbed layout with a bank-statement **Transaction History** tab (plus Coin Store access), and clean up deprecated mission-reward references in Profile tiles/badges.

## Capabilities

### New Capabilities
- `gamification-rewards`: Canonical six-action XP/Coin reward matrix, retirement of legacy mission/goal/foundation/course payouts, per-action IST frequency guards, server-only RPC enforcement, and independent 250 XP / 50 Coins IST daily earning caps with non-blocking polite limit feedback.
- `coin-store`: In-app Coin Store for spending earned Career Coins on Extra Resume Check credits (`50 Coins`) and Streak Shields (`75 Coins`), plus IST daily visit streak tracking and automatic 1-day-miss Streak Shield protection.
- `transaction-history`: Unified append-only XP and Coin transaction ledger (capturing earns, daily-cap-clamped payouts, store purchases, shield events, and admin adjustments) and the Profile page's bank-statement `Transaction History` tab.

### Modified Capabilities
<!-- Existing specs in openspec/specs/ (access-enforcement, admin-workspace, member-allowlist, otp-auth, unified-membership) do not change requirements; /admin/missions remains operational per admin-workspace. Note: unarchived change job-tracker (specs/job-tracker/spec.md) currently specifies 0-coin XP payouts for Applied/Interview/Offer; this change extends those job stage payouts with Career Coins and daily cap enforcement. -->

## Impact

- **Database & Types (`packages/supabase`):** New Postgres migration updating `xp_events` (or adding unified ledger columns `coins_delta`, `kind`, `metadata`), adding `profiles.streak_shields` and `profiles.extra_resume_checks` (plus weekly pillar/review reward tracking), updating `award_xp` / `move_job_stage_with_xp` and adding atomic Coin Store purchase + daily IST streak check-in RPCs, revoking direct `authenticated` execute permission on `award_xp`, and updating `packages/supabase/src/types.ts`.
- **Shared Constants & Helpers (`packages/shared`):** New `packages/shared/src/rewards.ts` (canonical reward table, IST day/week helpers, daily cap calculation, Coin Store catalog, transaction formatting) plus unit tests; updates to `packages/shared/src/jobs.ts` (`JOB_STAGE_COINS`) and retirement of reward expectations in UI consuming `courses.ts` / `goal-tracks.ts`.
- **Server Functions (`apps/cmdos/src/lib`):** Updates to `command-center.functions.ts` (`saveCareerProof`, `saveWeeklyReview`, retire `completeFoundationAction` XP), `jobs.functions.ts` (`createJob`, `moveJobStage` returning coins & daily-cap state), `engines.functions.ts` (`runEngineAnalysis` awarding weekly pillar check rewards), `me.functions.ts` (`getMe` IST streak check-in + store balances, zero-out `completeMission` / `completeGoalMission` payouts), `courses.functions.ts` (`toggleModule` zero-out XP), `admin.functions.ts` (`adminAdjustUser` logging ledger transactions, IST `activeToday`), and new `rewards.functions.ts` (`buyStoreItem`, `listTransactions`, `consumeExtraResumeCheck` entitlement helper).
- **UI (`apps/cmdos/src/routes`, `apps/cmdos/src/components`):** Updated `AppShell.tsx` (clickable Coins pill, Streak Shield indicator, navigation), new `/store` Coin Store view (or integrated store modal/route), tabbed `profile.tsx` with `Transaction History` bank-statement tab and updated stats/badges, updated `jobs.tsx` (`+Coins` and daily-cap notices), `EngineModal.tsx` (`+XP/+Coins` & cap notices), `CareerExecutionEngine.tsx` (proof/review rewards, no XP on weekly track actions), and updated `missions.tsx` / `courses.$slug.tsx` / `courses.tsx` / `admin/missions.tsx` UI copy.
