# Design

## Context

See [proposal.md](file:///home/pavan/proj/bluechip/bluechip/openspec/changes/private-resume-studio/proposal.md) for motivation and [specs/resume-studio/spec.md](file:///home/pavan/proj/bluechip/bluechip/openspec/changes/private-resume-studio/specs/resume-studio/spec.md) for behavioral contracts. Key codebase constraints shaping this design:

- **Runtime target:** `apps/cmdos` builds via TanStack Start + Nitro (`preset: "cloudflare-module"`, `nodeCompat: true` in [wrangler.jsonc](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/wrangler.jsonc)), meaning no writable server filesystem, no native binaries (`pdftotext`/`poppler`), strict Worker bundle size and CPU limits, and a `< 10s` end-to-end target for Resume Studio.
- **Current persisted resume surfaces:** [copilots.ts](file:///home/pavan/proj/bluechip/bluechip/packages/shared/src/copilots.ts) routes `"resume-reviewer"` through [chat.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/api/ai/chat.ts), which persists prompts and replies in `public.ai_conversations` and `public.ai_messages`. [profile.tsx](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/_authenticated/profile.tsx#L788-L793) renders a `"My Resume"` Quick Link showing a `"coming soon"` toast.
- **Existing Career Coin & Job Tracker plumbing:** `fair-points-and-coins` ([20261203000000_fair_points_and_coins.sql](file:///home/pavan/proj/bluechip/bluechip/packages/supabase/supabase/migrations/20261203000000_fair_points_and_coins.sql), [rewards.ts](file:///home/pavan/proj/bluechip/bluechip/packages/shared/src/rewards.ts), [rewards.functions.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/rewards.functions.ts)) already provides `FREE_DAILY_RESUME_CHECKS = 2`, `getIstDateIso()`, `profiles.extra_resume_checks`, `purchase_store_item`, and `consume_extra_resume_check`. `job-tracker` ([jobs.functions.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/jobs.functions.ts), [jobs.tsx](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/_authenticated/jobs.tsx)) already stores `company`, `role`, and `jd_text` (up to `20,000` chars).
- **Existing Lovable coupling:**
  - AI calls in [chat.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/api/ai/chat.ts), [engines.functions.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/engines.functions.ts), and [jobs.functions.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/jobs.functions.ts) post to `https://ai.gateway.lovable.dev/v1/chat/completions` using `LOVABLE_API_KEY` (and deprecated `google/gemini-2.5-flash` / `google/gemini-3-flash-preview`).
  - Build tooling wraps Vite via `@lovable.dev/vite-tanstack-config` in [apps/cmdos/package.json](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/package.json) and [vite.config.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/vite.config.ts).
  - `@bluechip/supabase` exports [previewAuthStorage.ts](file:///home/pavan/proj/bluechip/bluechip/packages/supabase/src/previewAuthStorage.ts) (`lovable-preview-auth:*` wired in [client.ts](file:///home/pavan/proj/bluechip/bluechip/packages/supabase/src/client.ts)) and [cron-auth.ts](file:///home/pavan/proj/bluechip/bluechip/packages/supabase/src/cron-auth.ts) (`LOVABLE_CRON_SECRET`).
  - [\_\_root.tsx](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/__root.tsx) references `.lovable.app` preview OG/Twitter images.

## Goals / Non-Goals

**Goals:**
- Process PDF resumes strictly in ephemeral memory (browser extraction -> stateless server AI analysis -> immediate disposal) with zero persistence in database tables, cloud storage, disk, browser storage, URLs, or logs.
- Deliver `< 10s` single-pass structured results (1–100 score across 4 criteria, summary, top 3 fixes, 3–4 Q-STAR side-by-side rewrites, and optional Job Tracker / pasted-JD matching).
- Enforce `2` free checks per IST day with zero-content accounting, honoring stored `extra_resume_checks` credits and seamless inline `50 Career Coins` unlocking while protecting members from losing checks/Coins on failed calls.
- Remove every Lovable dependency repo-wide and unify all AI calls on the bundled TypeScript Vercel AI SDK (`ai` + `@ai-sdk/openai-compatible`).

**Non-Goals:**
- Adding OCR for scanned image-only PDFs or persisting resume versions/history ("Resume Vault").
- Modifying `career_scores`, `profiles.cpi_score`, or awarding XP/Coins for running resume checks.
- Rewriting `"1-Click AI Resume Writer"` (`/ai/resume-writer`) beyond migrating its underlying `/api/ai/chat` runtime to Vercel AI SDK.
- Deleting historical `ai_conversations` rows created by earlier versions (though `/ai/resume-reviewer` redirects immediately to `/resume-studio` so no new resume chats can be created).

## Decisions

### 1. Browser-Memory PDF Extraction (`pdfjs-dist` Web Worker) + Structural Layout Signals
- **Choice:** Extract PDF text client-side inside `/resume-studio` using `pdfjs-dist` running in a Vite-bundled Web Worker (`workerSrc` imported locally via `?worker` / `?url`, never from a third-party CDN). Compute lightweight structural layout signals alongside extracted text (`pageCount`, `wordCount`, `lineCount`, `bulletLineCount`, `detectedHeadings`, `avgWordsPerLine`, `hasVeryLongParagraphs`) and release the `File`/`ArrayBuffer` immediately after extraction. Send only `{ resumeText, layoutMeta, targetJob? }` in HTTPS JSON body to the server check endpoint.
- **Rationale:**
  - Keeps raw `.pdf` binaries (embedded metadata, phone numbers, images) inside the user's browser RAM — raw PDF bytes never traverse the network or enter Worker memory.
  - Eliminates Cloudflare Worker bundle bloat (`unpdf` / serverless pdf.js) and CPU-limit spikes during parsing.
  - Fails fast (`< 300ms`) on encrypted, corrupted, or scanned/image-only PDFs (`extractedText.length < 80`) before invoking AI or consuming quota.
  - Supplies objective `pageCount` and formatting metrics so the `"Clear layout"` dimension (`3.2`) is grounded rather than guessed from flat text.
- **Alternatives considered:** Server-side parsing in Worker RAM via `unpdf` (`multipart/form-data` upload) adds ~1.5–2MB+ to the Worker bundle, consumes Worker CPU on every parse, and transmits raw PDFs over the wire. Sending raw base64 PDFs directly to multimodal LLM APIs slows uploads against `< 10s` and prevents local preflight validation.

### 2. Zero-Storage Client, Server, and Database Hygiene
- **Choice:**
  - **Client:** Hold `resumeText`, `layoutMeta`, optional `targetJob` edits, and `analysisResult` strictly in local React state inside the `/resume-studio` route component. Clear all state on component unmount and on `"Clear / New Check"`. Never write resume or result state to `localStorage`, `sessionStorage`, URL search params (only `?jobId=<uuid>` is passed from Job Tracker), or React Query cache.
  - **Server:** Implement the analysis endpoint (`analyzeResume` server function or `/api/resume/analyze` route handler) with explicit input bounds (max `40,000` chars `resumeText`, max `20,000` chars `jdText`), strict catch-block error sanitization (never passing `resumeText`, `jdText`, or AI output into thrown error strings or `console.error`), and zero persistence to `ai_conversations`, `ai_messages`, or `xp_events`.
  - **Routing:** Redirect `/ai/resume-reviewer` directly to `/resume-studio` (`beforeLoad` redirect + updated AI Hub card link in `ai/index.tsx` and `copilots.ts`), wire Profile's `"My Resume"` Quick Link to `/resume-studio`, and add `Resume Studio` under the `Build` sidebar group in [AppShell.tsx](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/components/layout/AppShell.tsx).
- **Rationale:** Satisfies 3.1 and 3.7 cleanly across browser memory, server memory, logs, and database.
- **Alternatives considered:** Leaving `/ai/resume-reviewer` live alongside `/resume-studio` would leave a persisted chat path that contradicts zero-storage positioning.

### 3. Single-Pass Structured Output via Vercel AI SDK (`ai` + `@ai-sdk/openai-compatible`) & Full Lovable Removal
- **Choice:**
  - **Shared AI Provider Module (`apps/cmdos/src/lib/ai-provider.server.ts`):** Bundle Vercel AI SDK (`ai` + `@ai-sdk/openai-compatible`) using `createOpenAICompatible` configured by `LLM_API_KEY` (defaulting `AI_BASE_URL` to NVIDIA NIM `https://integrate.api.nvidia.com/v1` and `AI_MODEL` to `nvidia/nemotron-3.5-lightning-30b-a3b` with `reasoningEffort: "none"`, while also supporting LiteLLM Proxy, OpenRouter, or OpenAI via `AI_BASE_URL`/`AI_MODEL` env overrides). Enable `supportsStructuredOutputs: true` / JSON-mode schema parsing with Zod validation so structured output works cleanly across NIM instruct models in ~2–5s.
  - **Resume Studio Analysis (`generateText` + `Output.object` / JSON fallback):** Execute **one** non-streaming structured-output call using a strict Zod schema returning:
    - `overallScore` (`1–100`), `dimensions` (`resultsWithNumbers`, `confidentTone`, `clearLayout`, `fieldFit` — each `{ score: 1..100, note: string }`), `summary`, `topFixes` (`[string, string, string]`)
    - `rewrites` (`3–4` items: `{ section, before, after, qstarBreakdown: { situation, task, action, result } }`)
    - `jobMatch` (included when JD text is provided: `{ matchPercent: 0..100, matchingStrengths: string[], missingSkills: string[], suggestedChanges: string[] }`)
    Enrich the system/user prompt with non-sensitive career metadata from `profiles` (`job_title`, `industry`, `years_experience`, `target_role`) for `"Fit for the field"` calibration, and strictly instruct `"no fabricated experience"` on `suggestedChanges`.
  - **Migrate Existing AI Callers:** Replace `fetch("https://ai.gateway.lovable.dev/...")` across [chat.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/api/ai/chat.ts) (`streamText` piped into the existing SSE wire format so [ai/$slug.tsx](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/_authenticated/ai/$slug.tsx) needs zero breaking protocol changes), [engines.functions.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/engines.functions.ts) (`generateText`), and [jobs.functions.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/jobs.functions.ts) (`generateText`).
  - **Remove Remaining Lovable Build/Auth/Meta Coupling:**
    - Replace `@lovable.dev/vite-tanstack-config` in [apps/cmdos/package.json](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/package.json) and [vite.config.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/vite.config.ts) with explicit standard plugins (`tanstackStart`, `viteReact`, `tailwindcss`, `viteTsConfigPaths`, `nitro`) matching current TanStack Start + Cloudflare Nitro output (`server/entry` -> `src/server.ts`, `envDir: monorepoRoot`).
    - Delete `packages/supabase/src/previewAuthStorage.ts` and `packages/supabase/src/cron-auth.ts`, remove `./cron-auth` export from [packages/supabase/package.json](file:///home/pavan/proj/bluechip/bluechip/packages/supabase/package.json) and `brokeredPreviewStorage` export from [packages/supabase/src/index.ts](file:///home/pavan/proj/bluechip/bluechip/packages/supabase/src/index.ts), and configure [client.ts](file:///home/pavan/proj/bluechip/bluechip/packages/supabase/src/client.ts) auth storage directly to `typeof window !== "undefined" ? localStorage : undefined`.
    - Remove `LOVABLE_API_KEY` and `LOVABLE_CRON_SECRET*` from [`.env.example`](file:///home/pavan/proj/bluechip/bluechip/.env.example) and replace `.lovable.app` image URLs in [\_\_root.tsx](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/__root.tsx) (using an app-local static OG asset or removing the third-party R2 URL).
- **Rationale:**
  - Single-pass `generateText` + `Output.object` on Flash keeps total roundtrip latency around `2–5s` (`< 10s` SLA).
  - Vercel AI SDK runs natively on Cloudflare Workers V8 isolates, supports TypeScript multi-provider switching natively without a separate Python LiteLLM proxy, and decouples all AI features from Lovable in one clean pass.
- **Alternatives considered:** Calling Gemini REST directly or requiring a self-hosted Python LiteLLM proxy; Vercel AI SDK gives multi-provider parity natively inside the Worker bundle.

### 4. Failure-Safe Two-Phase Quota & Inline Coin Consumption (`resume_check_usage`)
- **Choice:** Create a minimal content-free table `public.resume_check_usage`:
  - Columns: `user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE`, `ist_date date NOT NULL`, `free_checks_used integer NOT NULL DEFAULT 0 CHECK (free_checks_used >= 0 AND free_checks_used <= 2)`, `updated_at timestamptz NOT NULL DEFAULT now()`, `PRIMARY KEY (user_id, ist_date)`. Enable RLS (`SELECT` own row for active members; all mutations restricted to `service_role` RPCs).
  - Implement atomic `service_role` RPCs using `FOR UPDATE` row locking on `public.profiles`:
    1. `get_resume_check_quota(_user_id uuid)` -> returns `{ free_used, free_remaining, extra_credits, coins, ist_date }` (also surfaced cleanly via server query on `/resume-studio` load).
    2. `reserve_resume_check_slot(_user_id uuid, _allow_coin_spend boolean)`:
       - Verifies `is_active_member(_user_id)` and locks `profiles` `FOR UPDATE`.
       - Checks `free_checks_used` for `v_today_ist = (now() AT TIME ZONE 'Asia/Kolkata')::date`:
         - If `< 2`: increments `free_checks_used` and returns `slot_kind = 'free'`.
         - Else if `extra_resume_checks > 0`: decrements `extra_resume_checks` by `1` and returns `slot_kind = 'extra_credit'`.
         - Else if `_allow_coin_spend` and `coins >= 50`: deducts `50` from `profiles.coins` and returns `slot_kind = 'coin_spend'`.
         - Else: returns `allowed = false` with current balances (`reason = 'coins_required' | 'insufficient_coins'`).
    3. `finalize_resume_check_slot(_user_id uuid, _slot_kind text, _succeeded boolean)`:
       - If `_succeeded`: for `'coin_spend'`, inserts the `'spend'` row into `xp_events` (`coins_delta = -50, source = 'store:extra_resume_check', reason = 'Resume Studio: Extra Check', ist_date = v_today_ist`) — no `xp_events` row is written until AI analysis succeeds!
       - If NOT `_succeeded`: rolls back the reservation (`free_checks_used - 1` for `'free'`, `extra_resume_checks + 1` for `'extra_credit'`, or `coins + 50` for `'coin_spend'`) so transient AI or schema failures never cost a member a check or Coins.
- **Rationale:** Two-phase reserve/finalize prevents concurrent tab bypasses of the `2/day` cap or negative Coin balances, keeps `xp_events` clean of orphan debits on AI errors, stores zero resume/JD/score data, and lets members spend `50 Coins` inline without leaving `/resume-studio` and losing their in-memory PDF.
- **Alternatives considered:** Incrementing quota only *after* AI returns suffers from race conditions across parallel tabs; sending users to `/store` wipes in-memory browser PDF state.

### 5. Job Tracker One-Click Entry (`Tailor Resume`)
- **Choice:** Add a compact `Tailor Resume` button on every `JobCard` (desktop board and mobile tab layout, using `e.stopPropagation()` so clicking does not trigger `onOpen`) and inside `JobDetailPanel` in [jobs.tsx](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/_authenticated/jobs.tsx), navigating to `/resume-studio?jobId=${job.id}`. Inside `/resume-studio`, load the member's `listJobs` query so both `?jobId` deep links and the in-page Job Tracker selector pre-fill `company`, `role`, and `jd_text` into ephemeral local state immediately.
- **Rationale:** Reuses existing `listJobs` caching and keeps the URL clean of sensitive resume data while making per-job tailoring a single click.

## Risks / Trade-offs

- **Image-only / flattened PDFs (e.g., rasterized Canva exports) have no text layer** -> Local `pdfjs-dist` extraction detects `< 80` extracted characters in `< 300ms` before calling AI and shows an immediate, friendly explanation asking for a text-selectable PDF without charging quota.
- **Replacing `@lovable.dev/vite-tanstack-config` may omit hidden Nitro/SSR Vite defaults** -> Inspect the installed package or run `pnpm turbo build`, `pnpm turbo typecheck`, `pnpm --filter @bluechip/cmdos preview` (Wrangler/Nitro smoke check) to ensure identical `.output/nitro.json` (`cloudflare-module` + `nodeCompat`) and `server.ts` entry handling.
- **Deleting `previewAuthStorage` breaks Lovable preview iframe session brokering** -> Intentional per full Lovable removal; standard `localStorage` auth storage works identically across standalone browser origins and localhost.
- **Cloudflare Worker cold/AI timeouts breaching 10s** -> Configure an explicit AbortSignal / timeout (`8.5s`–`9s`) on the AI SDK call using a fast Flash model, compact prompt tokens, and bounded structured JSON schema so normal analyses finish in `2–5s` and timeouts cleanly release the reserved quota slot.
- **Legacy `resume-reviewer` entries in `ai_conversations` / `ai_messages`** -> Redirecting `/ai/resume-reviewer` -> `/resume-studio` stops all new writes; legacy rows remain untouched unless an optional user purge action is desired later.

## Migration Plan

1. Create and apply Supabase migration `packages/supabase/supabase/migrations/20261204000001_private_resume_studio.sql` creating `public.resume_check_usage` with RLS and adding `get_resume_check_quota`, `reserve_resume_check_slot`, and `finalize_resume_check_slot` RPCs; update [types.ts](file:///home/pavan/proj/bluechip/bluechip/packages/supabase/src/types.ts).
2. Remove `previewAuthStorage.ts` and `cron-auth.ts` from `packages/supabase` and update `client.ts`, `index.ts`, `package.json`.
3. Replace `@lovable.dev/vite-tanstack-config` in `apps/cmdos/package.json` & `vite.config.ts`, install `ai`, `@ai-sdk/openai-compatible`, and `pdfjs-dist`, and update `.env.example` and `__root.tsx`.
4. Implement `ai-provider.server.ts`, migrate `chat.ts`, `engines.functions.ts`, and `jobs.functions.ts` onto Vercel AI SDK, and implement `resume-studio.functions.ts` + pure client PDF extraction/layout helpers.
5. Build `/resume-studio`, redirect `/ai/resume-reviewer`, update `AppShell.tsx`, `profile.tsx`, `ai/index.tsx`, `copilots.ts`, and `jobs.tsx` (`Tailor Resume`).
6. Verify with `node --test`, `pnpm turbo typecheck`, `pnpm turbo lint`, `pnpm turbo build`, grep verification for zero remaining Lovable runtime/build dependencies, and browser end-to-end checks.
