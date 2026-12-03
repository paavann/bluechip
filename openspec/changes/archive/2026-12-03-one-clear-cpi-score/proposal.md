# Proposal

## Why

The Career Power Index (CPI) is currently calculated and stored inconsistently across onboarding (`0–25` baseline multiplied by `4`), Dashboard pillar engines (`1–100` averaged with unscaled `0–25` onboarding columns), course completion bonuses added directly to `profiles.cpi_score`, and a disconnected `/career` workspace that uses an anonymous `localStorage` identity, averages only completed areas, and never updates the dashboard. In addition, the Achievement milestone checks only whether `evidence > 0`, Dashboard and `/career` maintain separate achievement stores, `/tools` displays hardcoded mock scores, and the AI score parser fails whenever the model formats a score as `X/100` or adds trailing numbers in its reply. Standardizing on one plain-average 1–100 CPI formula, bringing `/career` under member authentication with unified storage and live sync, enforcing real proof on all three milestones, and hardening AI score extraction makes CPI trustworthy, immediate, and consistent across every screen.

## What Changes

- **BREAKING — Single plain-average CPI on a 1–100 scale (6.1):**
  - Standardize all six area scores (`clarity`, `authority`, `reach`, `evidence`, `energy`, `revenue`) to `1–100` across onboarding (`computeBaseline`), Dashboard `EngineModal`, `/career`, Profile breakdown/radar charts (`profile.tsx`), `/tools` pages, and Admin views.
  - Compute `cpi_score = Math.round((clarity + authority + reach + evidence + energy + revenue) / 6)` everywhere with zero multipliers (`* 4` removed) and zero direct course-completion CPI bonuses (`toggleModule` no longer bumps `cpi_score`; completion toast copy updated).
  - Run a one-time database migration to scale legacy `0–25` onboarding area rows cleanly and recompute `profiles.cpi_score` as the plain average of `career_scores`.
- **BREAKING — Authenticated `/career` workspace with instant dashboard CPI & reward sync (6.2):**
  - Move `/career` inside `_authenticated` and retire the `CAREER_ACCESS_CODE` gate, HMAC session tokens, and `localStorage` `bc_member_id` split, starting clean under each signed-in member's `auth.users.id`.
  - When a member completes any pillar assessment on `/career` or Dashboard (`EngineModal`), or adds/updates/deletes an item in the unified Achievement Vault, save the updated `1–100` area score to `career_scores`, recalculate `profiles.cpi_score` immediately, and invalidate client queries so the main dashboard, sidebar, profile, and `/tools` update at once.
  - Trigger the canonical `fair-points-and-coins` weekly `pillar_check` reward (`+50 XP`, `+10 Coins`, once per pillar per IST week) from `/career` assessments as well as Dashboard checks, and trigger the `career_proof` reward (`+25 XP`, `+5 Coins`, up to 3/IST day) from unified Achievement Vault additions on both surfaces.
- **Unified Achievement Vault & live proof-checked milestones (6.3):**
  - Merge Dashboard's Career Proof Bank (`career_proofs`) and `/career`'s Achievement Vault (`evidence_entries`) into one user-scoped Achievement Vault (`career_proofs` extended with optional Q-STAR polish, quality score, raw input, and category metadata) that dynamically recalculates the `evidence` score (`quantity + quality + diversity`) and CPI.
  - Track real completed pillar checks separately from onboarding baseline estimates so onboarding gives a starting CPI without prematurely marking Career Checkup complete.
  - Display the 3 Command Center milestones (`Career Checkup`, `90-Day Goal`, `Achievement Vault`) and evaluate them live from real member activity:
    - **Career Checkup:** all six area scores have had an actual check completed.
    - **90-Day Goal:** the member has an active goal (`status = 'active'`) saved in `diamond_goals`.
    - **Achievement Vault:** at least 3 saved vault results contain real numeric proof (digits in metric/result fields, excluding unreplaced `[ADD NUMBER]` placeholders).
- **Resilient AI score extraction (6.4):**
  - Replace the naive `lastIndexOf("SCORE")` trailing-number scan in `extractScore` with a prioritized, unit-tested parser checking title/heading lines, labelled fields, bold numbers, and the closing summary—always taking the numerator of `X/100` or `X out of 100`, ignoring `X/25` or `X/10` sub-scores, and validating `1–100`.
- **Live `/tools` scores:** Replace hardcoded mock scores on `/tools` and `/tools/$slug` with live member `career_scores` and wire `/tools/$slug` to launch the interactive engine.

## Capabilities

### New Capabilities
- `cpi-scoring`: Canonical 1–100 area scoring and plain-average CPI calculation across onboarding, engines, Profile, `/tools`, and Admin; retirement of `* 4` onboarding multipliers and course-completion CPI bumps; and resilient multi-strategy AI score extraction.
- `career-workspace`: Migration of `/career` to an authenticated member workspace tied to `auth.users`, retiring standalone access-code/localStorage sessions, writing assessments directly to `career_scores` and `profiles.cpi_score`, and granting weekly `pillar_check` rewards via the canonical reward engine.
- `foundation-milestones`: Unified Achievement Vault (`career_proofs` + Q-STAR polish/evidence scoring) and live Command Center milestone tracker verifying six real area checks, an active 90-day goal, and three quantified achievements with real numbers.

### Modified Capabilities
- `unified-membership`: Updates the `/career` workspace boundary requirement so `/career` operates as an authenticated `BlueChip Member` workspace rather than a separate `Diamond` access-code workspace, while preserving XP progression levels on `/journey`.

<!-- Note: Unarchived change `fair-points-and-coins` (specs/gamification-rewards/spec.md) grants `pillar_check` and `career_proof` rewards on Dashboard checks and Career Proof Bank creations; this change extends those same server-enforced rewards to authenticated `/career` assessments and unified Achievement Vault creations. -->

## Impact

- **Database & Types (`packages/supabase`):** New migration adding pillar-check completion tracking (e.g., `checked_pillars` / check timestamps on `career_scores`), extending `career_proofs` with optional Q-STAR vault columns (`raw_input`, `polished_bullet`, `quality_score`, `quality_note`, `category`), keying/linking `/career` assessment history (`clarity_sessions`, `authority_sessions`, `reach_sessions`, `energy_sessions`, `energy_rewrites`, `revenue_sessions`) to `auth.users.id` (with RLS for active members), dropping legacy access-code assumptions, migrating legacy `0–25` `career_scores` rows and recomputing `profiles.cpi_score`, and updating `packages/supabase/src/types.ts`.
- **Shared Helpers & Tests (`packages/shared`):** Shared CPI averaging and score extraction/validation helpers (or `cpi.ts` / `engines.ts` updates) and unit tests; updates to `career-workspace.ts` types if unified with `career_proofs`.
- **Server Functions (`apps/cmdos/src/lib`):** Updates to `me.functions.ts` (`computeBaseline` 1–100 scale, plain average in `completeOnboarding`), `courses.functions.ts` (remove CPI bonus), `engines.functions.ts` (multi-tier `extractScore`, mark pillar checked, immediate CPI update), `career-workspace.functions.ts` (require Supabase auth instead of HMAC/access-code, read/write `career_scores`, `profiles.cpi_score`, `career_proofs`, and `grantCareerRewardForUser`), and `command-center.functions.ts` (live milestone evaluation for 6 checked areas, active `diamond_goals`, and 3+ numbered proofs; evidence score recalculation on proof add/edit/delete).
- **UI & Routes (`apps/cmdos/src/routes`, `apps/cmdos/src/components`):** Move `routes/career.tsx` into `routes/_authenticated/career.tsx`, simplify `CareerWorkspace.tsx` (remove `AccessGate` / `localStorage` ID / `Diamond` gate, unify CPI display to 6-pillar plain average, integrate unified Achievement Vault, invalidate `["me"]`, `["command-center"]`, `["profile-stats"]`, `["daily-reward-status"]`, `["transactions"]` immediately), render live 3-milestone checklist in `CareerExecutionEngine.tsx`, fix `/ 100` scaling in `profile.tsx`, update completion toast in `courses.$slug.tsx`, unify CPI helper across `admin/members.tsx` and `MemberDetailDrawer.tsx`, and wire `/tools` + `/tools/$slug` to live `scores` + engine trigger.
