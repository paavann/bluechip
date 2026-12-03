# Design

## Context

See [proposal.md](file:///home/pavan/proj/bluechip/bluechip/openspec/changes/one-clear-cpi-score/proposal.md) for motivation and [specs/](file:///home/pavan/proj/bluechip/bluechip/openspec/changes/one-clear-cpi-score/specs/) for behavioral contracts. Key codebase constraints shaping this design:

- `public.profiles.cpi_score` and `public.career_scores` (`clarity`, `authority`, `reach`, `evidence`, `energy`, `revenue`) store user-scoped telemetry under `auth.users.id`. Today [`computeBaseline`](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/me.functions.ts#L381-L428) saves `0–25` values into `career_scores` and multiplies by `4` in `completeOnboarding`, [`runEngineAnalysis`](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/engines.functions.ts#L70-L108) writes `1–100` into `career_scores` and divides by `6`, [`toggleModule`](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/courses.functions.ts#L72-L87) adds a direct bonus to `profiles.cpi_score`, and [`profile.tsx`](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/_authenticated/profile.tsx#L252-L281) divides chart bars and radar vertices by `25`.
- `/career` ([career.tsx](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/career.tsx), [CareerWorkspace.tsx](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/components/career/CareerWorkspace.tsx), [career-workspace.functions.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/career-workspace.functions.ts)) currently runs outside `_authenticated` using `CAREER_ACCESS_CODE`, HMAC tokens, `localStorage` `bc_member_id`, and `members` / `*_sessions` / `evidence_entries`, computing CPI across completed pillars only and never updating `career_scores` or `profiles.cpi_score`.
- Achievement storage is split between `public.career_proofs` (Command Center Career Proof Bank, granting `+25 XP / +5 Coins` up to 3/IST day) and `public.evidence_entries` (`/career` Achievement Vault, scoring `quantity + quality + diversity`).
- [`getCommandCenter`](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/command-center.functions.ts#L197-L202) computes `FOUNDATION_ACTIONS` (`career-checkup`, `ninety-day-goal`, `achievement-stack`), but [`CareerExecutionEngine.tsx`](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/components/dashboard/CareerExecutionEngine.tsx) does not render them, `career-checkup` checks `> 0` (which onboarding already satisfies), `ninety-day-goal` omits `status = 'active'`, and `achievement-stack` checks `career_scores.evidence <= 0`.
- [`extractScore`](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/engines.functions.ts#L14-L25) slices from `lastIndexOf("SCORE")` and selects the last `1–100` integer, causing `X/100` to parse as `100` and trailing digits to overwrite scores.
- [`tools/index.tsx`](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/_authenticated/tools/index.tsx) and [`tools/$slug.tsx`](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/_authenticated/tools/$slug.tsx) display hardcoded mock scores.

## Goals / Non-Goals

**Goals:**
- Provide one deterministic, unit-tested CPI calculation (`Math.round(sum / 6)` over six `1–100` area scores) shared across onboarding, Dashboard, `/career`, Profile, `/tools`, and Admin.
- Authenticate `/career` via Supabase Auth + active-membership enforcement (`_authenticated`) and unify storage onto `career_scores`, `profiles.cpi_score`, and `career_proofs`.
- Track actual completed pillar checks separately from onboarding baselines and evaluate all three Command Center milestones live from verified database state.
- Upgrade AI score extraction into a prioritized multi-strategy parser with comprehensive unit tests.

**Non-Goals:**
- Preserving or auto-migrating anonymous browser `localStorage` `bc_member_id` sessions into authenticated user accounts (`/career` starts clean under `auth.users.id`).
- Changing the `250 XP / 50 Coins` daily caps, `3/day` proof limit, or weekly `pillar_check` reward amounts established in `fair-points-and-coins`.
- Modifying AI copilot chat endpoints (`/api/ai/chat`) unrelated to the six C.A.R.E.E.R. area engines.

## Decisions

### 1. Shared CPI Math, Vault Evidence Formula & Quantified-Proof Predicate (`@bluechip/shared/cpi`)
- **Choice:** Create `packages/shared/src/cpi.ts` (exported as `@bluechip/shared/cpi`) containing:
  - `CPI_PILLARS = ["clarity", "authority", "reach", "evidence", "energy", "revenue"] as const`
  - `computeCpi(scores)`: clamps each of the six pillars to `0..100` and returns `Math.round((clarity + authority + reach + evidence + energy + revenue) / 6)`.
  - `isQuantifiedProof(entry)`: inspects `metric`, `impact`, `description`, and `polished_bullet` (after stripping unreplaced `[ADD NUMBER...]` placeholders) and returns `true` if any field contains a digit (`/\d/`).
  - `computeVaultEvidenceScore(entries)`: returns `0` when `entries.length === 0`; otherwise computes `quantity = Math.min(40, entries.length * 5)`, `quality = Math.round(avgQuality * 0.4)` (using `entry.quality_score` when present, or fallback `80` for quantified manual entries / `55` for unquantified manual entries), and `diversity = Math.min(20, distinctCategories * 4)` (using `entry.category || entry.proof_type`), clamped to `1..100`.
  - `extractEngineScore(text, pillar?)`: four-tier parser detailed in Decision 4.
- **Rationale:** Centralizing pure math, proof quantification checks, and score extraction in `@bluechip/shared` guarantees identical results across server functions, React components, admin views, and Node unit tests.
- **Alternatives considered:** Duplicating calculation logic separately in `me.functions.ts`, `engines.functions.ts`, `career-workspace.functions.ts`, and `MemberDetailDrawer.tsx` led directly to the current drift (`* 4` vs `/ 6` vs `/ completed.length`).

### 2. Onboarding 1–100 Baseline & Explicit Check Completion Tracking (`career_scores.checked_pillars`)
- **Choice:**
  - Update `computeBaseline` in `me.functions.ts` so its heuristic outputs directly on `1..100` (scaling the current `0–25` scoring logic by `4` and clamping `1..100`), and compute initial `cpi_score = computeCpi(baseline)` without any `* 4` step.
  - Add `checked_pillars text[] NOT NULL DEFAULT '{}'::text[]` to `public.career_scores`. Onboarding leaves `checked_pillars` as `'{}'::text[]`. Running an area check in `EngineModal`, completing a `/career` assessment, or saving an entry in the unified Achievement Vault appends that pillar name to `checked_pillars` (deduplicated).
- **Rationale:** Keeps onboarding's immediate calibrated starting CPI while ensuring **Career Checkup** (`checked_pillars` contains all 6 pillars) requires real post-onboarding checks rather than falsely passing on `score > 0`.
- **Alternatives considered:** Leaving `career_scores` at `0` after onboarding would force new members to start at `CPI 0` and break personalized "weakest pillar" guidance on Day 1.

### 3. Authenticated `/career` + Unified `career_proofs` Achievement Vault
- **Choice:**
  - Move `apps/cmdos/src/routes/career.tsx` to `apps/cmdos/src/routes/_authenticated/career.tsx`, remove `AccessGate` / `CAREER_ACCESS_CODE` / HMAC tokens / `localStorage` `bc_member_id`, and protect all server functions in `career-workspace.functions.ts` with `requireSupabaseAuth`.
  - Add `user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE` (with RLS requiring `auth.uid() = user_id AND public.is_active_member(auth.uid())`) to `clarity_sessions`, `authority_sessions`, `reach_sessions`, `energy_sessions`, `energy_rewrites`, and `revenue_sessions` so `/career` assessment history and Executive Rewrites belong cleanly to the signed-in user.
  - Extend `public.career_proofs` with nullable/defaulted Vault columns (`category text`, `raw_input text NOT NULL DEFAULT ''`, `polished_bullet text NOT NULL DEFAULT ''`, `quality_score integer`, `quality_note text NOT NULL DEFAULT ''`). Route both Dashboard (`saveCareerProof`, `deleteCareerProof`) and `/career` (`saveEvidence`, `deleteEvidence`) through shared server helpers operating on `career_proofs`:
    - Inserting a new proof calls `grantCareerRewardForUser` (`career_proof`: `+25 XP`, `+5 Coins`, max 3/IST day).
    - Creating, editing, or deleting any proof recalculates `career_scores.evidence = computeVaultEvidenceScore(remainingProofs)`, updates `checked_pillars` (adding `"evidence"` when `remainingProofs.length > 0`, or removing `"evidence"` if `remainingProofs.length === 0` and no `EngineModal` Evidence run exists—wait: simpler and cleaner: keep `"evidence"` in `checked_pillars` if an `EngineModal` check ran, or compute `evidence = 0` when Vault empties to 0), and updates `profiles.cpi_score = computeCpi(nextScores)`.
    - Note on `EngineModal` Evidence vs Vault: running `EngineModal` Evidence still updates `career_scores.evidence` + `checked_pillars` + `cpi_score`, while Vault mutations recompute `evidence` from saved proofs whenever proofs exist (`entries.length > 0`) or reset Vault-derived `evidence` to `0` when the last Vault proof is deleted.
  - On `/career`, `generateCareerAssessment` writes to `*_sessions` (`user_id`), updates `career_scores[pillar]` (`1–100`), appends `pillar` to `checked_pillars`, updates `profiles.cpi_score = computeCpi(nextScores)`, and calls `grantCareerRewardForUser` (`pillar_check`: `+50 XP`, `+10 Coins`, once per pillar per IST week).
  - Client mutations on both `EngineModal` and `/career` invalidate `["me"]`, `["command-center"]`, `["career-workspace"]`, `["profile-stats"]`, `["daily-reward-status"]`, `["transactions"]`, and `["leaderboard"]`.
- **Rationale:** Eliminates duplicate evidence stores and disconnected workspace sessions while reusing `fair-points-and-coins`'s atomic Postgres reward engine and RLS membership protections.
- **Alternatives considered:** Syncing two separate tables (`career_proofs` and `evidence_entries`) via triggers or client fetches would risk drift, duplicate reward claims, and inconsistent quantified-count checks.

### 4. Multi-Strategy AI Score Extraction (`extractEngineScore`)
- **Choice:** Parse Markdown engine replies using four prioritized tiers, validating integers `1..100`, always selecting the **numerator** `N` of `N/100` or `N out of 100`, and filtering out sub-score denominators (`/25`, `/10`), INR amounts (`₹`), and percentile labels (`P25`, `P50`, `P75`, `P90`):
  1. **Title / Heading lines:** Scan Markdown headings (`#{1,6}`) matching `SCORE` (preferring pillar-specific or `YOUR/OVERALL/FINAL` headings over `SUB-SCORES`, `LEVERAGE SCORE`, `RECRUITER DISCOVERABILITY SCORE`). Inspect the heading line first, then the immediate lines beneath that heading until the next heading.
  2. **Labelled fields:** Scan bottom-up for lines matching `(overall|final|composite|<pillar>)?\s*score\s*[:\-–=]` (excluding known sub-score labels and `/25` or `/10` fractions).
  3. **Bold numbers:** Scan bottom-up inside the closing half of the reply for `**N/100**`, `**N out of 100**`, or standalone `**N**` outside bulleted sub-score lists and numbered step prefixes (`1.`).
  4. **Closing summary:** Scan the final non-empty paragraph/lines for `N/100`, `N out of 100`, or a standalone `1–100` integer on its own line.
  - If extraction returns `null`, `runEngineAnalysis` returns `score: null` and `EngineModal` shows the analysis with an explicit non-blocking notice that the score was not parsed so the user can re-run rather than silently assuming it saved.
- **Rationale:** Directly covers the prompt formats across all six engines in `packages/shared/src/engines.ts` and common LLM variations without switching `EngineModal` away from streaming/rendering rich Markdown.
- **Alternatives considered:** Switching all six Dashboard engines to JSON-only prompts would require redesigning `EngineModal` report rendering and breaking existing Markdown output styles.

### 5. Live Foundation Milestone Evaluation & UI Cleanup
- **Choice:**
  - Evaluate all three `FOUNDATION_ACTIONS` live inside `getCommandCenter` (and enforce identical predicates in `completeFoundationAction`):
    - `career-checkup`: `CPI_PILLARS.every((p) => checkedPillars.includes(p))`
    - `ninety-day-goal`: `COUNT(*) > 0` on `diamond_goals` with `member_id = userId AND status = 'active'`
    - `achievement-stack` (titled **Achievement Vault**): `proofs.filter(isQuantifiedProof).length >= 3`
  - Render a compact **Foundation Milestones** strip/section inside `CareerExecutionEngine.tsx` showing live status, progress counts (`N/6 areas checked`, active goal status, `N/3 numbered results`), and direct action links/buttons, with zero XP/Coin badges.
  - Retire course-completion CPI increments in `courses.functions.ts` (`toggleModule`) and update the completion toast in `courses.$slug.tsx`.
  - Wire `/tools` and `/tools/$slug` to `useMe().data.scores` and `EngineModal`, update `profile.tsx` bars and radar chart from `/ 25` to `/ 100`, and use `computeCpi` consistently in Admin.

## Risks / Trade-offs

- **Legacy `0–25` vs `1–100` disambiguation during migration** → For existing `career_scores` rows, seed `checked_pillars` from `reward_claims` (`action_type = 'pillar_check'`) and `xp_events` (`source LIKE 'pillar_check:%' OR source LIKE 'engine:%'`). Any unchecked pillar with a value in `1..25` on an onboarded profile whose `cpi_score > 25` (or whose `checked_pillars` is empty and max pillar `<= 25`) is safely recognized as a legacy `0–25` baseline and multiplied by `4` (clamped `1..100`) before recomputing `profiles.cpi_score = ROUND(sum / 6)`.
- **Unauthenticated bookmarks to `/career`** → Moving `/career` under `_authenticated` redirects unauthenticated visitors to `/login?redirect=/career`, which aligns with the product decision that `/career` is strictly for authenticated `BlueChip Member` users.
- **Vault deletion resets `evidence` score when empty** → Deleting all entries in the unified Vault sets `career_scores.evidence = 0` and recalculates `cpi_score`, which is reversible as soon as the member adds an entry or runs the Dashboard Evidence engine.

## Migration Plan

1. Add and apply `packages/supabase/supabase/migrations/20261203000001_one_clear_cpi_score.sql`:
   - Add `checked_pillars text[] NOT NULL DEFAULT '{}'::text[]` to `public.career_scores`.
   - Extend `public.career_proofs` with `category`, `raw_input`, `polished_bullet`, `quality_score`, `quality_note`.
   - Add `user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE` and active-member RLS policies to `clarity_sessions`, `authority_sessions`, `reach_sessions`, `energy_sessions`, `energy_rewrites`, and `revenue_sessions`.
   - Backfill `checked_pillars` from `reward_claims` / `xp_events`, scale legacy `0–25` baseline scores to `1–100`, and recompute `profiles.cpi_score` as `ROUND(sum / 6)`.
2. Update `packages/supabase/src/types.ts` to reflect new columns.
3. Implement `@bluechip/shared/cpi` (`computeCpi`, `extractEngineScore`, `isQuantifiedProof`, `computeVaultEvidenceScore`) with unit tests (`node --test`).
4. Update server functions (`me.functions.ts`, `courses.functions.ts`, `engines.functions.ts`, `career-workspace.functions.ts`, `command-center.functions.ts`).
5. Move `/career` route under `_authenticated`, update `CareerWorkspace.tsx`, `CareerExecutionEngine.tsx`, `EngineModal.tsx`, `profile.tsx`, `courses.$slug.tsx`, `tools/index.tsx`, `tools/$slug.tsx`, and `MemberDetailDrawer.tsx`.
6. Verify with unit tests, `pnpm turbo typecheck`, `pnpm turbo lint`, `pnpm turbo build`, and browser verification.
