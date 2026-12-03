# Design

## Context

See [proposal.md](file:///home/pavan/proj/bluechip/bluechip/openspec/changes/fair-points-and-coins/proposal.md) for motivation and the capability specs under [specs/](file:///home/pavan/proj/bluechip/bluechip/openspec/changes/fair-points-and-coins/specs/) for behavioral contracts. Current codebase constraints shaping this design:

- `public.profiles` stores `xp`, `level`, `coins`, `streak_days`, and `last_active_date`, guarded against direct client updates by `guard_profile_privileged_columns()` in [20261202000000_initial_schema.sql](file:///home/pavan/proj/bluechip/bluechip/packages/supabase/supabase/migrations/20261202000000_initial_schema.sql).
- `public.xp_events` (`id`, `user_id`, `amount`, `source`, `created_at`) logs only XP amounts; `public.award_xp` accepts `_coins` without recording Coin earnings, updates `streak_days` only when called using UTC dates, and remains granted to `authenticated`.
- Unarchived change `job-tracker` ([20261202000002_job_tracker_v2.sql](file:///home/pavan/proj/bluechip/bluechip/packages/supabase/supabase/migrations/20261202000002_job_tracker_v2.sql), [jobs.functions.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/jobs.functions.ts)) added `jobs.xp_awarded_stages` and `public.move_job_stage_with_xp` awarding `30`/`50`/`100` XP once per job stage with `_coins = 0`.
- Legacy rewards remain active across [me.functions.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/me.functions.ts) (`completeMission`, `completeGoalMission`), [command-center.functions.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/command-center.functions.ts) (`completeFoundationAction`), and [courses.functions.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/courses.functions.ts) (`toggleModule`), while `saveCareerProof`, `saveWeeklyReview`, and [engines.functions.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/engines.functions.ts) (`runEngineAnalysis`) currently award `0` XP and `0` Coins.
- Standalone `/career` ([CareerWorkspace.tsx](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/components/career/CareerWorkspace.tsx)) authenticates with a device-local `bc_member_id` and shared access code unlinked to `auth.users`, and remains separate from `EngineModal` / `career_scores`.
- No metered resume-check tool exists yet; the separate resume check feature will consume extra-check entitlements granted by the Coin Store.

## Goals / Non-Goals

**Goals:**
- Route all XP and Career Coin earnings, Coin Store purchases, Streak Shield consumptions, and admin adjustments through atomic `service_role` Postgres RPCs locked with row-level `FOR UPDATE` on `public.profiles`.
- Separate deduplication (`public.reward_claims`) from the financial statement (`public.xp_events`) so capped `0 XP / 0 Coin` actions still record claim consumption without cluttering Transaction History.
- Standardize daily caps (`250 XP / 50 Coins`), proof daily counts (`3/day`), weekly reviews, weekly pillar checks, and login streaks on `Asia/Kolkata` (IST).
- Provide a clean entitlement API/RPC (`consume_extra_resume_check`) for the separately built resume check tool.

**Non-Goals:**
- Implementing the resume check tool itself or its 2 free daily check UI/routes.
- Integrating `/career` HMAC workspace sessions with Supabase `auth.users` or awarding pillar/evidence XP from `/career`.
- Introducing real-money payments, Coin gifting/transfers, or admin Coin Store catalog CRUD.
- Deleting historical `xp_events`, `missions`, `user_missions`, `goal_mission_completions`, or `user_courses` data.

## Decisions

### 1. Unified Ledger (`xp_events`) + Separate Idempotency Claims (`reward_claims`)
- **Choice:** Extend `public.xp_events` with `coins_delta integer NOT NULL DEFAULT 0`, `event_kind text NOT NULL DEFAULT 'earn'` (`'earn' | 'spend' | 'shield' | 'admin' | 'legacy'`), `reason text`, and `ist_date date NOT NULL DEFAULT ((now() AT TIME ZONE 'Asia/Kolkata')::date)`, backfilling existing rows to `event_kind = 'legacy'` and `ist_date = (created_at AT TIME ZONE 'Asia/Kolkata')::date`. Add a composite index `idx_xp_events_user_ist_kind ON public.xp_events (user_id, ist_date, event_kind)` and keep `idx_xp_events_user_created` for Transaction History pagination. Separately create `public.reward_claims (id, user_id, action_type, claim_key, ist_date, created_at)` with `UNIQUE (user_id, claim_key)` (for weekly/per-job claims) and `idx_reward_claims_user_action_date ON public.reward_claims (user_id, action_type, ist_date)`.
- **Rationale:** Separating `reward_claims` from `xp_events` solves two problems cleanly: (a) if a user hits `250 XP / 50 Coins` and completes a Weekly Review or Pillar Check, `reward_claims` still locks out re-claiming tomorrow while `xp_events` avoids noisy `+0 XP / +0 Coins` rows in the bank statement; (b) Proof Point daily limit checks (`< 3` on `ist_date`) remain tamper-proof even if a member deletes a proof after earning points.
- **Alternatives considered:** Storing `dedupe_key` directly on `xp_events` would require inserting `+0/+0` rows when capped or losing deduplication when capped, and splitting coins into a second `coin_events` table would force cross-table union pagination for Transaction History.

### 2. Atomic Reward & Daily Cap Engine (`public.grant_career_reward`) + Job Tracker Extension
- **Choice:** Revoke `authenticated` execute access on `public.award_xp` and introduce `public.grant_career_reward(_user_id uuid, _action_type text, _requested_xp integer, _requested_coins integer, _claim_key text, _reason text)` (`SECURITY DEFINER`, `SET search_path = ''`, `service_role` only). Inside a single transaction holding `FOR UPDATE` on `public.profiles`:
  1. Verify `public.is_active_member(_user_id)`.
  2. Call `public.touch_daily_streak_internal(_user_id)` (or `touch_daily_streak`) so any reward action also ensures today's IST streak state is up to date.
  3. Check `_claim_key` uniqueness in `public.reward_claims` (return early with `already_claimed = true` if present) and for `career_proof` verify `count(*) < 3` on `(user_id, 'career_proof', v_today_ist)`.
  4. Sum `amount` and `coins_delta` from `xp_events` for `(user_id, v_today_ist, 'earn')`, compute independent headroom `GREATEST(0, 250 - sum_xp)` and `GREATEST(0, 50 - sum_coins)`, and clamp granted values `v_grant_xp` and `v_grant_coins`.
  5. Insert the claim into `reward_claims`; update `profiles.xp`, `profiles.level = GREATEST(1, 1 + next_xp / 500)`, and `profiles.coins`; insert into `xp_events` only if `v_grant_xp > 0 OR v_grant_coins > 0`.
  6. Return `{ awarded_xp, awarded_coins, xp_capped, coins_capped, daily_xp_used, daily_coins_used, already_claimed, action_limit_reached, new_xp, new_level, new_coins, new_streak }`.
  Update `public.move_job_stage_with_xp` (via `DROP` + `CREATE` to extend `RETURNS TABLE`) to invoke `grant_career_reward` for `applied` (`30 XP / 5 Coins`), `interview` (`50 XP / 10 Coins`), and `offer` (`100 XP / 25 Coins`) with claim key `'job_stage:' || _job_id || ':' || _next_stage`, and update `createJob` in `jobs.functions.ts` to call `grant_career_reward` when a job is created directly in `applied`/`interview`/`offer`.
- **Rationale:** Serializing per-user updates with `FOR UPDATE` on `profiles` guarantees exact daily caps even under parallel requests, and clamping boundary rewards independently prevents losing remaining headroom when XP (`4:1` on Offer, `6:1` on Applied) and Coins (`5:1` cap ratio) hit limits slightly differently.
- **Alternatives considered:** Enforcing daily caps in TypeScript before calling `award_xp` suffers from read-then-write race conditions on rapid clicks or concurrent tabs.

### 3. IST Calendar Helpers & Shared Catalog (`packages/shared/src/rewards.ts`)
- **Choice:** Add `packages/shared/src/rewards.ts` (exported as `@bluechip/shared/rewards` and unit-tested with `node --test`) defining `REWARD_MATRIX`, `DAILY_XP_CAP = 250`, `DAILY_COIN_CAP = 50`, `PROOF_DAILY_LIMIT = 3`, `MAX_STREAK_SHIELDS = 2`, `STORE_ITEMS`, `getIstDateIso(date)`, `getIstWeekStartIso(date)`, and `formatTransactionLabel(row)`. Add `JOB_STAGE_COINS` in `packages/shared/src/jobs.ts`. Update `command-center.functions.ts` (`startOfWeekIso`) and `admin.functions.ts` (`activeToday`) to use the shared IST helpers.
- **Rationale:** `Asia/Kolkata` has a fixed `+05:30` offset with no daylight saving transitions, making pure UTC+330m date/Monday math deterministic across Cloudflare Workers, Node tests, and browser clients while matching `membership.ts`.

### 4. Server-Side Action Wiring & Guardrails
- **Choice:**
  - **Career Proof Point (`saveCareerProof`):** Only invoke `grant_career_reward` when creating a new proof (`!data.id`); editing an existing proof updates `career_proofs` without rewarding.
  - **Weekly Career Review (`saveWeeklyReview`):** Require at least one non-empty trimmed field (`movedForward`, `blockers`, or `nextPriority`) before claiming `'weekly_review:' || istWeekStart`; if all fields are empty, still allow saving draft text (or validate non-empty on submit) with `0` reward so blank saves cannot farm `50 XP / 10 Coins`.
  - **Pillar Check (`runEngineAnalysis`):** When `score !== null` is extracted and saved to `career_scores`, invoke `grant_career_reward` with `'pillar_check:' || data.pillar || ':' || istWeekStart`.
  - **Legacy retirement:** Update `completeMission`, `completeGoalMission`, `completeFoundationAction`, and `toggleModule` to skip `award_xp` and return `xp: 0, coins: 0` (also removing negative XP on module uncheck). Update UI in `missions.tsx`, `CareerExecutionEngine.tsx`, `courses.tsx`, `courses.$slug.tsx`, and `admin/missions.tsx`.
  - **Admin adjustments:** Update `adminAdjustUser` to read previous `xp`/`coins` before updating `profiles` and insert an `'admin'` row into `xp_events` whenever `xpDelta !== 0 || coinsDelta !== 0`.
- **Rationale:** Keeps all existing member tools, courses, and admin mission workflows intact per Option A while aligning every reward entry point with the six-action matrix.

### 5. IST Daily Visit Streak, Streak Shield, and Coin Store RPCs
- **Choice:** Add `streak_shields integer NOT NULL DEFAULT 0` and `extra_resume_checks integer NOT NULL DEFAULT 0` to `public.profiles` and include both columns in `guard_profile_privileged_columns()`.
  - **`public.touch_daily_streak(_user_id uuid)`:** Invoked inside `getMe` (and `grant_career_reward`). Compares `profiles.last_active_date` to `v_today_ist`:
    - `= v_today_ist`: fast no-op return `{ streak_days, shield_used: false }`.
    - `= v_today_ist - 1`: `streak_days += 1`, `last_active_date = v_today_ist`.
    - `= v_today_ist - 2` and `streak_shields > 0` and `streak_days >= 1`: decrement `streak_shields`, increment `streak_days` by `1`, set `last_active_date = v_today_ist`, insert `'shield'` row into `xp_events` (`amount = 0, coins_delta = 0, reason = 'Streak Shield protected your streak'`), return `shield_used: true`.
    - Otherwise: `streak_days := 1`, `last_active_date := v_today_ist`.
  - **`public.purchase_store_item(_user_id uuid, _item_slug text)`:** Validates active member, locks `profiles`, enforces `coins >= price` and `streak_shields < 2` (for `streak_shield`), deducts Coins, increments `extra_resume_checks` or `streak_shields`, and logs a `'spend'` row in `xp_events` (`coins_delta = -price`).
  - **`public.consume_extra_resume_check(_user_id uuid)` + `consumeExtraResumeCheck` helper in `rewards.functions.ts`:** Atomic decrement `extra_resume_checks = extra_resume_checks - 1` when `> 0`, ready for the separate resume check tool to call after 2 free daily checks.
- **Rationale:** Checking streak inside `getMe` guarantees that simply signing in or opening any authenticated page maintains the daily streak and triggers Streak Shield toast feedback once on the day of return, without needing a separate cron job that could miss timezone edges.

### 6. UI Surface Architecture (`/store`, `/profile` Tabs, TopBar & Toasts)
- **Choice:**
  - **Coin Store (`/store`):** Dedicated authenticated route [store.tsx](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/_authenticated/store.tsx) reachable by clicking the Coins pill in [`AppShell.tsx`](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/components/layout/AppShell.tsx) `TopBar`, from Profile `QuickLinks`, and from sidebar nav (or `You` group), displaying current Coins, daily earning headroom (`XP today: X/250`, `Coins today: Y/50`), held Streak Shields (`N/2`), and Extra Resume Check credits alongside one-click buy actions.
  - **Profile Tabs (`/profile`):** Wrap existing Profile cards in `Tabs` (`Overview` | `Transaction History`) using `@/components/ui/tabs`. `Transaction History` queries paginated `listTransactions` (`xp_events` filtered by `all | earn | spend`) showing exact local/IST timestamp (`date + HH:mm:ss`), cause label, signed XP, and signed Coins. Update `ProgressTracker` and `AchievementsGrid` in `profile.tsx` to drop `First Mission` / `Daily Sweep` and reflect active real-progress milestones (e.g., Proof Points, Applications, Interviews, Streak).
  - **Toast & Banner Feedback:** Rewarding mutations (`jobs.tsx`, `CareerExecutionEngine.tsx`, `EngineModal.tsx`) surface `+{xp} XP · +{coins} Coins` when awarded, or a calm `"Daily points limit reached (250 XP / 50 Coins) — your progress is saved."` message when clamped or capped, and `AppShell.tsx` / `useMe` notifies once when `shield_used` is true.

## Risks / Trade-offs

- **Running `touch_daily_streak` inside `getMe` increases write frequency on first load of a day** → Early `last_active_date = v_today_ist` check skips `UPDATE` on subsequent `getMe` queries within the same IST day (`staleTime: 30_000`), keeping repeat loads read-only after the first check-in.
- **Historical `xp_events` rows have `coins_delta = 0` and raw `source` codes** → Backfill `event_kind = 'legacy'` and map legacy prefixes (`mission:`, `goal_mission:`, `course:`, `diamond-foundation:`, `job_stage:`) in `formatTransactionLabel()` so older statements read cleanly without corrupting historical XP totals.
- **Changing `move_job_stage_with_xp` return columns breaks existing function replacement in Postgres** → Explicitly `DROP FUNCTION public.move_job_stage_with_xp(uuid, uuid, public.job_stage)` and recreate it inside the single migration transaction alongside `types.ts` and `jobs.functions.ts` updates.
- **Legacy `jobs` already in `applied`/`interview`/`offer` have `xp_awarded_stages` set without Coins** → Expected; existing cards retain historical XP, and moving into any newly reached rewarded stage awards both the new XP and Career Coins.

## Migration Plan

1. Add and apply `packages/supabase/supabase/migrations/20261203000000_fair_points_and_coins.sql` (schema alterations on `profiles` and `xp_events`, `reward_claims` table + RLS, updated `guard_profile_privileged_columns`, locked-down `award_xp`, new `grant_career_reward`, `touch_daily_streak`, `purchase_store_item`, `consume_extra_resume_check`, and updated `move_job_stage_with_xp`).
2. Regenerate/update `packages/supabase/src/types.ts`.
3. Add `packages/shared/src/rewards.ts` + unit tests (`packages/shared/tests/rewards.test.ts`), and update `packages/shared/src/jobs.ts`.
4. Implement `apps/cmdos/src/lib/rewards.functions.ts` and update `command-center.functions.ts`, `jobs.functions.ts`, `engines.functions.ts`, `me.functions.ts`, `courses.functions.ts`, and `admin.functions.ts`.
5. Update UI components and routes (`AppShell.tsx`, `store.tsx`, `profile.tsx`, `jobs.tsx`, `EngineModal.tsx`, `CareerExecutionEngine.tsx`, `missions.tsx`, `courses.tsx`, `courses.$slug.tsx`, `admin/missions.tsx`).
6. Verify with `node --test`, `pnpm turbo typecheck`, `pnpm turbo build`, ESLint, and browser smoke checks.
