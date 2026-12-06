# Design

## Context

See [proposal.md](./proposal.md) for motivation and [spec.md](./specs/daily-briefings/spec.md) for behavioral requirements.

Today, [TodaysBrief.tsx](../../../apps/cmdos/src/components/dashboard/TodaysBrief.tsx) and the `AI Strategist` card in [index.tsx](../../../apps/cmdos/src/routes/_authenticated/index.tsx) compute static template copy on the client from `useMe()` (`profiles`, `career_scores`, `user_missions`). Meanwhile, the codebase already has:
- Structured LLM invocation via `generateAiObject()` in [ai-provider.server.ts](../../../apps/cmdos/src/lib/ai-provider.server.ts) (Vercel AI SDK + Zod schema + compact JSON fallback).
- IST (`Asia/Kolkata`) calendar helpers (`getIstDateIso()`, `getIstWeekStartIso()`) in `@bluechip/shared/rewards` and SQL expressions `(now() AT TIME ZONE 'Asia/Kolkata')::date`.
- Rich per-user telemetry across `jobs`, `diamond_goals`, `goal_milestones`, `weekly_reviews`, `career_proofs`, `goal_mission_completions`, and `user_courses`.
- Active-membership enforcement via `requireSupabaseAuth` middleware and `public.is_active_member(...)` RLS helpers.

## Goals / Non-Goals

**Goals:**
- Generate one personalized, Deepa-voiced briefing + unified `AI Strategist` insight per active onboarded member per IST day in a single `generateAiObject()` call.
- Cache the generated payload per `(user_id, ist_date)` so repeat dashboard visits render in milliseconds with zero LLM cost.
- Keep `/` non-blocking: render the dashboard immediately and hydrate briefings asynchronously.
- Enforce `1` manual refresh per IST day atomically without burning the allowance on failed AI calls.
- Keep PII out of prompts, restrict deep links to an explicit internal allowlist, and recover gracefully via an uncached deterministic signal-aware fallback.

**Non-Goals:**
- Admin/coach manual briefing authoring or cohort broadcast tools in `/admin`.
- Historical multi-day briefing feed or journal archive UI.
- Logging dashboard briefings inside `ai_conversations` / `ai_messages` or charging Career Coins for daily briefings/refreshes.

## Decisions

### 1. Persistence & Caching Schema (`public.user_briefings`)
- **Choice:** Add a `public.user_briefings` table keyed by `PRIMARY KEY (user_id, ist_date)` storing:
  - `user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE`
  - `ist_date date NOT NULL DEFAULT ((now() AT TIME ZONE 'Asia/Kolkata')::date)`
  - `payload jsonb NOT NULL` (validated structured briefing + strategist fields)
  - `refresh_count integer NOT NULL DEFAULT 0 CHECK (refresh_count >= 0 AND refresh_count <= 1)`
  - `model_id text NOT NULL DEFAULT ''`
  - `created_at timestamptz NOT NULL DEFAULT now()`
  - `updated_at timestamptz NOT NULL DEFAULT now()` (with `set_updated_at()` trigger)
- **RLS & Access Control:** Mirror `resume_check_usage`: `REVOKE ALL` from `PUBLIC, anon, authenticated`; `GRANT SELECT` to `authenticated` with policy `(select auth.uid()) = user_id AND (select public.is_active_member((select auth.uid())))`; `GRANT ALL` to `service_role`. All inserts and refresh updates go strictly through server functions using `supabaseAdmin` after `requireSupabaseAuth`.
- **Alternatives considered:**
  - *Storing latest brief on `profiles` JSON column:* Rejected because `profiles` is fetched on every route by `getMe()` and embedding JSON/refresh tracking there bloats global auth/shell payloads.
  - *Append-only history table:* Unnecessary complexity for v1 since history browsing is out of scope; `(user_id, ist_date)` provides O(1) PK lookups and makes unique per-day caching trivial. (Rows from prior IST days can remain or be pruned later without schema changes if history is added later.)

### 2. Dedicated Non-Blocking Server Functions vs. Extending `getMe()`
- **Choice:** Keep `getMe()` unchanged and introduce dedicated server functions (`getDailyBriefing` and `refreshDailyBriefing` in `apps/cmdos/src/lib/briefings.functions.ts`) queried only on `/` via TanStack Query (`["daily-briefing", userId]`).
- **Rationale:** `getMe()` executes inside `AppShell` across every authenticated route. Putting an LLM generation inside `getMe()` would delay initial dashboard paint by several seconds on cold IST days and risk triggering briefing generation when a member navigates directly to `/jobs` or `/courses`.
- **Alternatives considered:** Generating briefings inside `getMe()` on `/`. Rejected for latency coupling and cross-route overhead.

### 3. Single Structured `generateAiObject()` Call for Both `TodaysBrief` & `AI Strategist`
- **Choice:** Use one `generateAiObject()` invocation (`timeoutMs: 12000`, `maxOutputTokens: 1200`, `temperature: 0.35`) with a Zod output schema containing:
  - `focus_today` (concise 1–2 sentence primary focus) + `focus_action` (allowlisted enum + short label)
  - `where_you_stand` (1–2 sentence trajectory & pipeline synthesis)
  - `edge_this_week` (1–2 sentence strategic lever grounded in blockers/challenge/goal) + `edge_action` (allowlisted enum + short label)
  - `closer` (short coach sign-off referencing `first_name` and today's momentum)
  - `strategist_headline` (1 short punchy sentence for the `AI Strategist` card)
  - `strategist_next_step` (1 actionable line for the `AI Strategist` card)
- **Rationale:** Hydrating both dashboard intelligence blocks from one prompt keeps their advice coherent (instead of duplicating weakest-pillar copy) with zero extra LLM calls, and linking the `AI Strategist` card directly to `/ai/career-strategist` connects the summary to the interactive copilot.
- **Alternatives considered:** Two separate LLM calls or keeping `AI Strategist` static. Rejected because two calls double cost/latency, while keeping `AI Strategist` static leaves contradictory/repetitive copy on `/`.

### 4. Concurrency, Race Safety, and `1/day` Manual Refresh Semantics
- **Initial generation race (multiple open tabs on cache miss):** Perform `INSERT ... ON CONFLICT (user_id, ist_date) DO NOTHING` after AI generation, then `SELECT` the authoritative row for `(user_id, ist_date)` so concurrent first-visit loads converge on a single cached brief without constraint errors.
- **Manual refresh (`refreshDailyBriefing`):**
  1. Read today's row for `(user_id, ist_date)` and reject early if no initial brief exists yet or if `refresh_count >= 1`.
  2. Run live telemetry fetch + `generateAiObject()` *before* incrementing `refresh_count`.
  3. On AI success, execute an atomic conditional update `UPDATE user_briefings SET payload = ..., refresh_count = 1, model_id = ... WHERE user_id = $1 AND ist_date = $2 AND refresh_count = 0 RETURNING *`. If zero rows update (concurrent double-click race), return the error/already-refreshed state cleanly.
  4. On AI failure, return an error without touching `refresh_count` or overwriting the existing `payload`.
- **Rationale:** Guarantees failed AI calls never burn the member's single daily refresh or wipe out a working cached brief.

### 5. Sanitized Cross-Table Snapshot & Accuracy Fixes
- **Choice:** Define shared pure types, telemetry snapshot types, action-target allowlist, and deterministic fallback logic in `packages/shared/src/briefings.ts` (exported from `@bluechip/shared/briefings`), and build the server-side cross-table snapshot loader + prompt builder in `apps/cmdos/src/lib/briefings-helpers.ts` querying:
  - `profiles`: `first_name`, `job_title`, `industry`, `target_role`, `primary_goal`, `biggest_challenge`, `target_timeline`, `linkedin_status`, `last_promotion`, `years_experience`, `streak_days`, `cpi_score`, `created_at`, `onboarding_completed` (omits `email`, `last_name`, `display_name`, `linkedin_url`).
  - `career_scores`: six `1–100` pillar scores + `checked_pillars`.
  - `diamond_goals` + `goal_milestones`: active goal title, `target_role`, `target_date`, `progress`, next incomplete milestone, and count of overdue milestones (`target_date < todayIst`).
  - `jobs`: stage breakdown (`saved`, `applied`, `interview`, `offer`), up to 5 priority/active roles (`company`, `role`, `stage`, `follow_up_date`), and count of overdue/due-today follow-ups (`follow_up_date <= todayIst`) — omitting `recruiter_contact` and raw `jd_text`.
  - `weekly_reviews`: latest row (`week_start`, truncated `moved_forward`, `blockers`, `next_priority`).
  - `career_proofs`: total count, quantified count (`isQuantifiedProof`), and up to 2 recent proof titles/metrics.
  - Activity progress: today's completed daily missions (comparing `completed_at` IST date or `goal_mission_completions` on `todayIst`, fixing the existing un-dated `status === "completed"` quirk in `TodaysBrief.tsx`) and course completion summary from `user_courses`.
- **Prompt grounding rule:** Instruct the model to reference only concrete facts present in the snapshot (never invent companies, interviews, or metrics) and keep Deepa's direct, concise executive coach voice.

### 6. Allowlisted Action Targets & Dashboard Modal Dispatch
- **Choice:** Represent action targets as a closed enum (`BriefingActionTarget`) in `packages/shared/src/briefings.ts`:
  - Routes: `"jobs"` (`/jobs`), `"missions"` (`/missions`), `"courses"` (`/courses`), `"resume_studio"` (`/resume-studio`), `"ai_strategist"` (`/ai/career-strategist`)
  - Dashboard modals: `"engine_clarity"`, `"engine_authority"`, `"engine_reach"`, `"engine_evidence"`, `"engine_energy"`, `"engine_revenue"`, `"goal_modal"`, `"proof_modal"`, `"weekly_review_modal"`
  - Sentinel: `"none"`
- **UI wiring:** Pass a compact action handler from `index.tsx` to `TodaysBrief` (`onAction(target)`), which navigates for routes, calls `setOpenEngine(pillar)` for engine targets, or toggles a lightweight modal request prop passed into `CareerExecutionEngine` to open `goalOpen`, `proofOpen`, or `reviewOpen`. Any unrecognized target from raw LLM output normalizes to `"none"`.

### 7. Onboarding Gate & Deterministic Signal-Aware Fallback (Uncached)
- If `profile.onboarding_completed` is `false`, `getDailyBriefing()` returns `{ kind: "onboarding_required" }` immediately without invoking AI or creating a `user_briefings` row, and `TodaysBrief` renders a clean placeholder prompt.
- If `generateAiObject()` fails (`AiConfigurationError`, `AiRateLimitError`, timeout, or schema error) during `getDailyBriefing()`, the server builds a deterministic signal-aware briefing directly from the real `BriefingTelemetrySnapshot` (prioritizing overdue job follow-ups -> weekly review blockers -> overdue goal milestones -> weakest unchecked pillar -> `EDGE_MAP` fallback) and returns `{ kind: "ready", source: "fallback", ... }` **without** inserting into `user_briefings`. That keeps the dashboard functional offline/without an API key and lets AI take over automatically on the next load once healthy.

## Risks / Trade-offs

- **[Risk] Cold-visit latency (~2–5s) on first dashboard open of the IST day** -> Mitigation: Load `getDailyBriefing()` via an independent client `useQuery` so the rest of `/` renders immediately while `TodaysBrief` and `AI Strategist` display clean skeleton states; enforce a `12s` timeout and fall back gracefully on timeout.
- **[Risk] LLM invents non-existent job details, metrics, or invalid CTA targets** -> Mitigation: Enforce closed Zod `enum` for `focus_action` / `edge_action`, pass explicit structured counts/lists with strict grounding instructions, and normalize any unexpected output in `briefings-helpers.ts` before persistence.
- **[Risk] Free-text user inputs in `weekly_reviews` / `jobs` / `career_proofs` could contain prompt-injection text** -> Mitigation: Wrap user-supplied strings in delimited `<member_data>` blocks in the user prompt and instruct the system prompt to treat them strictly as untrusted data; closed Zod schema + server-side target allowlist limits blast radius even if text is manipulated.
- **[Risk] Concurrent dashboard opens or rapid refresh clicks** -> Mitigation: Use `(user_id, ist_date)` PK with `ON CONFLICT DO NOTHING` on first insert and `WHERE refresh_count = 0` conditional update on refresh.

## Migration Plan

1. Apply additive Supabase migration creating `public.user_briefings`, updated-at trigger, and RLS policies; regenerate/update `packages/supabase/src/types.ts`.
2. Deploy server functions (`briefings.functions.ts`, `briefings-helpers.ts`) and updated dashboard components (`TodaysBrief.tsx`, `CareerExecutionEngine.tsx`, `index.tsx`).
3. Rollback: Reverting client changes restores fallback/static rendering with zero impact on existing tables (`profiles`, `career_scores`, `jobs`, `diamond_goals`), and `public.user_briefings` can remain unused or be dropped cleanly.
