# Design

## Context

See [proposal.md](file:///home/pavan/proj/bluechip/bluechip/openspec/changes/profile-resume-and-moonlight/proposal.md) for motivation and `specs/profile-resume/spec.md` / `specs/moonlight/spec.md` for behavioral contracts.

Key codebase constraints shaping this design:
- **Runtime & Deployment:** `apps/cmdos` runs on Cloudflare Workers via TanStack Start + Nitro (`cloudflare-module` preset with `nodejs_compat`), with no writable local filesystem and no native binaries. Browser-side PDF extraction already exists via `pdfjs-dist` Web Worker in [resume-pdf.client.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/resume-pdf.client.ts).
- **Monorepo Layering:** Pure TypeScript types, Zod domain schemas, normalization, prompt builders, and deterministic fallbacks MUST live in `packages/shared/src/` (exported via `package.json`), with app server functions, UI, and AI calls in `apps/cmdos/src/`, and SQL migrations/types in `packages/supabase/`.
- **AI & Chat Infrastructure:** [ai-provider.server.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/ai-provider.server.ts) exposes `generateAiObject` (structured Zod outputs) and `streamAiMessages` (SSE streaming). [chat.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/api/ai/chat.ts) and [ai.functions.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/ai.functions.ts) already manage `ai_conversations` and `ai_messages` under active-member RLS.
- **Access & Telemetry:** Every route, server function, API route, database table, and Storage object must enforce `is_active_member` (`access-enforcement`), while leaving `career_scores`, `profiles.cpi_score`, and `xp_events` untouched by Moonlight.
- **Current Resume State:** `packages/supabase` currently has no Storage buckets (`avatar_url` is a URL column only), and `/resume-studio` (`openspec/changes/private-resume-studio`) currently enforces a strict zero-storage UI banner and ephemeral-only processing.

## Goals / Non-Goals

**Goals:**
- Provide job-board-style opt-in Profile Resume persistence (private `.pdf` Storage + extracted text + structured career summary in Postgres) reusable across Profile, Moonlight, Resume Studio, and AI Copilots.
- Avoid routing 10 MB PDF binaries through Cloudflare Worker server functions by extracting PDF text in the browser and uploading the binary directly to user-scoped private Supabase Storage before finalizing metadata/summary server-side.
- Deliver a cohesive `/moonlight` workspace combining 9 structured AI discovery/launch services (backed by `generateAiObject` and persisted outputs) with a persistent contextual Moonlight Coach chat backed by `ai_conversations`.
- Keep all Moonlight capabilities unlimited for active members with strict anti-fabrication prompts grounded in saved resume text and `career_proofs`.

**Non-Goals:**
- Building an external freelance gig scraper, live third-party marketplace API integration, or in-app peer-to-peer payment/booking system.
- OCR for scanned image-only PDFs (retain the existing text-selectable PDF requirement).
- Altering `profiles.cpi_score`, `career_scores`, or Career Coin / XP rewards for Moonlight actions.
- Retaining Resume Studio's strict zero-storage-everywhere claim once Profile Resume persistence is active (ad-hoc Resume Studio uploads remain non-persistent unless explicitly saved to Profile).

## Decisions

### 1. Client-Side PDF Extraction + Direct Private Storage Upload + Server-Side Summary Persistence
- **Choice:** Reuse [extractResumeFromPdfFile](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/resume-pdf.client.ts) in the browser to validate PDF magic bytes, `<= 10 MB`, non-encryption, and `>= 80` readable text chars (`< 300ms`). Upload the raw `.pdf` file directly from the authenticated client to a private Supabase Storage bucket (`resumes`) under `${userId}/resume-${timestamp}.pdf`, then invoke `saveProfileResume` server function with `{ storagePath, fileName, fileSizeBytes, extractedText, layoutMeta }`. The server function verifies active membership, confirms `${userId}/` path prefix ownership, runs `generateAiObject` to extract a structured `ProfileResumeSummary` (falling back deterministically to keyword/layout cues if AI times out), upserts `public.member_resumes` (`user_id PRIMARY KEY`), and deletes any superseded PDF file from Storage.
- **Rationale:** Keeps 10 MB binary uploads off Cloudflare Worker request memory/CPU, preserves instant client validation before touching Storage or AI, guarantees atomic cleanup of replaced files, and ensures every downstream feature gets both raw normalized text and fast compact structured fields (`roles`, `skills`, `domains`, `tools`, `quantifiedHighlights`).
- **Alternatives considered:** Parsing PDFs inside a Cloudflare Worker via multipart upload risks Worker bundle bloat and CPU/memory spikes; storing only structured JSON without the PDF prevents job-board-style re-download from `/profile`.

### 2. Dedicated `public.member_resumes` Table vs. Adding Wide Columns to `profiles`
- **Choice:** Create `public.member_resumes` (`user_id` PK -> `auth.users`, `storage_path`, `file_name`, `file_size_bytes`, `page_count`, `word_count`, `extracted_text`, `layout_meta` jsonb, `structured_summary` jsonb, `summary_status`, timestamps) rather than adding up to `40,000`-char `extracted_text` columns onto `public.profiles`.
- **Rationale:** Keeps `getMe` / `profiles` queries lightweight on every navigation (`AppShell` `useMe` runs across every route), while exposing only lightweight `hasSavedResume` / filename metadata in `MeData` or dedicated `getProfileResume` queries when full resume text is needed.
- **Alternatives considered:** Storing `extracted_text` directly on `profiles` bloats routine `select("*")` calls in `me.functions.ts` and `admin.functions.ts`.

### 3. Cross-App Reuse & Resume Studio Alignment
- **Choice:**
  - **Resume Studio (`/resume-studio`):** Query `getProfileResumeSummary` on load. When a Profile Resume exists, display a one-click `"Use my Profile Resume"` action that calls `analyzeResumeCheck` via a new optional `useProfileResume: boolean` input (server reads `member_resumes` directly so the full 40k text doesn't have to round-trip from client, while still honoring the `2/day` IST free check / `50 Coin` unlock). Drag-and-drop ad-hoc PDF upload continues to work independently without overwriting `member_resumes` (with an optional `"Save to Profile"` toggle). Update `PRIVACY_GUARANTEE_TEXT` in [resume-studio.ts](file:///home/pavan/proj/bluechip/bluechip/packages/shared/src/resume-studio.ts) to accurately distinguish saved Profile Resumes from ad-hoc session checks.
  - **AI Copilots (`/api/ai/chat`):** When building the system prompt in [chat.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/api/ai/chat.ts), fetch the caller's `member_resumes.structured_summary` (and compact profile context) server-side so any copilot knows the member's real background without manual pasting—minimizing PII (excluding raw phone/email lines by relying on `structured_summary` for standard copilots, while Moonlight uses sanitized `extracted_text` + `structured_summary`).
- **Rationale:** Preserves Resume Studio's Coin economy and ad-hoc privacy expectations while fulfilling the "upload once, use everywhere" job-board mental model.

### 4. Moonlight Domain & Data Architecture (`moonlight_*` Tables + Shared Catalog)
- **Choice:**
  - **`packages/shared/src/moonlight.ts`:** Define the canonical 9-service metadata (`MOONLIGHT_SERVICES` across `Discover`, `Package & Price`, `Sell & Execute`), calibration enums (`visibility_mode`: `'stealth_b2b' | 'balanced' | 'public_brand'`; `category`: `'advisory' | 'freelance' | 'coaching' | 'workshops' | 'audits' | 'digital_assets' | 'writing' | 'micro_products'`; `conflict_risk`: `'low' | 'medium' | 'high'`), Zod schemas, deterministic fallback helpers, and pure context-formatting functions.
  - **Database tables (`packages/supabase`):**
    1. `public.moonlight_profiles` (`user_id` PK): `weekly_hours`, `monthly_target_inr`, `visibility_mode`, `day_job_constraints`, `preferred_formats[]`, `additional_notes`.
    2. `public.moonlight_opportunities` (`id`, `user_id`, `batch_id`, pathway fields, `is_saved`, `sprint_steps` jsonb): stores Opportunity Radar runs and persisted bookmarked paths + 30-day checklist state. Non-saved items from older batches can be pruned on new Opportunity Radar runs so saved paths are never lost.
    3. `public.moonlight_service_runs` (`id`, `user_id`, `opportunity_id` nullable, `service_slug`, `input_payload` jsonb, `output_payload` jsonb): stores structured outputs for the remaining 7 AI services (`skill_audit`, `offer_builder`, `rate_modeler`, `bio_copy`, `icp_platforms`, `outreach_kit`, `safety_planner`) so members can revisit past outputs without regenerating.
  - **Unified Context Assembly (`apps/cmdos/src/lib/moonlight.functions.ts`):** Reuse a server-side snapshot loader (modeled on `loadBriefingSnapshot` in [briefings.functions.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/lib/briefings.functions.ts)) pulling `member_resumes`, `profiles`, `career_scores`, latest `career_proofs`, latest `revenue_sessions` (for compensation calibration), `user_courses`, and `moonlight_profiles`.
- **Rationale:** Structured persistence lets each Moonlight service act like an interactive workbench (save pathways, iterate offers/rates, inspect past kits) rather than ephemeral chat scrollback.

### 5. Integrating Moonlight Coach Chat onto Existing `/api/ai/chat`
- **Choice:** Register `"moonlight-coach"` in [copilots.ts](file:///home/pavan/proj/bluechip/bluechip/packages/shared/src/copilots.ts) (routing AI Hub card or direct access into `/moonlight?tab=chat`, just like `"resume-reviewer"` redirects to `/resume-studio`) and extend [chat.ts](file:///home/pavan/proj/bluechip/bluechip/apps/cmdos/src/routes/api/ai/chat.ts) to accept an optional `moonlightOpportunityId` in the POST JSON body. When `copilotSlug === "moonlight-coach"`, the server loads the member's `member_resumes`, `profiles`, `career_scores`, `career_proofs`, `moonlight_profiles`, and (if supplied) the selected `moonlight_opportunities` row + latest service runs, appending a compact context block to the system prompt before calling `streamAiMessages`.
- **Rationale:** Reuses existing SSE streaming, `ai_conversations` / `ai_messages` tables, `ai.functions.ts` CRUD (`listConversations`, `getConversation`, `deleteConversation`), and `admin/ai-usage.tsx` telemetry with zero duplicate chat infrastructure.
- **Alternatives considered:** Creating separate `moonlight_conversations` / `moonlight_messages` tables and a duplicate `/api/moonlight/chat` SSE endpoint duplicates auth, streaming, and admin usage logic unnecessarily.

### 6. UI Organization for 9 Services + Chat in `/moonlight`
- **Choice:** Structure `/moonlight` around a persistent top **Context & Calibration Bar** (Profile Resume attachment/status pill + CPI/Proofs badges + expandable Calibration panel) and four clear workspace views:
  1. **Discover** (`Opportunity Radar` grid with category/risk filters & `"Save Path"` + `Skill Monetization Audit` drawer/tab)
  2. **Launch Studio** (Active pathway selector + cards/panels for the 6 packaging & go-to-market services: `Offer & Package Builder`, `Rate & Income Modeler`, `Side-Hustle Bio & Copy`, `Buyer (ICP) & Platforms`, `Outreach & Proposal Kit`, `Day-Job Safety & Weekly Planner`)
  3. **Saved Paths & 30-Day Tracker** (Bookmarked pathways with checkable 4-week milestones + quick-open into Launch Studio or Coach Chat)
  4. **Coach Chat** (Integrated persistent chat panel — accessible as a tab or slide-over context drawer so users can ask follow-ups while viewing any pathway)
- **Rationale:** Prevents tab overload across 10 modules by grouping them cleanly along the user's natural journey (*Discover -> Package & Execute -> Track -> Ask Coach*).

## Risks / Trade-offs

- **AI latency or malformed JSON on multi-pathway Opportunity Radar (`6-10` structured pathways)** -> Use `generateAiObject` with bounded string lengths, an explicit timeout (`28s`), `temperature: 0.35`, and compact JSON fallback already implemented in `ai-provider.server.ts`, plus clear retry UX without losing calibration state.
- **Hallucinated credentials, fake client wins, or reckless legal/tax advice** -> Enforce strict prompt guardrails: outreach/offers may cite only verified resume facts and logged `career_proofs`; Day-Job Safety & Conflict Planner explicitly displays a non-legal disclaimer (`informational planning checklist, not legal or tax advice`).
- **Orphaned Storage PDFs if `saveProfileResume` fails after Storage upload** -> Client uploads with user-owned path and retries `saveProfileResume`; on replacement or deletion, server removes old Storage paths via `supabaseAdmin.storage.from("resumes").remove(...)`; deleting a user cascades Postgres rows and can clean storage via admin helper if needed.
- **PII exposure in AI prompts (phone/email/address in raw `extracted_text`)** -> Add a pure redaction helper in `@bluechip/shared/profile-resume` that strips obvious phone/email patterns before passing `extracted_text` into AI prompts, while preserving full text for user preview if desired.
- **Private Storage bucket missing in local/staging Supabase environments** -> Include idempotent `INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) ... ON CONFLICT (id) DO NOTHING` and Storage RLS policies directly inside the Supabase migration SQL so `supabase db reset` / `supabase migration up` creates everything reproducibly.

## Migration Plan

1. Author and apply Supabase migration `packages/supabase/supabase/migrations/<timestamp>_profile_resume_and_moonlight.sql` creating private `resumes` bucket + Storage RLS policies, `member_resumes`, `moonlight_profiles`, `moonlight_opportunities`, and `moonlight_service_runs` with `is_active_member` RLS; update `packages/supabase/src/types.ts`.
2. Add `@bluechip/shared/profile-resume` and `@bluechip/shared/moonlight` modules + unit tests in `packages/shared/tests/`, and update `@bluechip/shared/copilots` (`moonlight-coach`) and `@bluechip/shared/resume-studio` (`PRIVACY_GUARANTEE_TEXT` replacement).
3. Implement server modules (`profile-resume.functions.ts`, `moonlight.functions.ts`, `moonlight-helpers.ts`) and extend `me.functions.ts`, `resume-studio.functions.ts`, and `routes/api/ai/chat.ts`.
4. Build UI: Profile `"My Resume"` attachment card (`profile.tsx`), Resume Studio `"Use Profile Resume"` integration (`resume-studio.tsx`), `AppShell.tsx` navigation entry (`Convert` -> `Moonlight`), and `/moonlight` workspace + Coach Chat (`routes/_authenticated/moonlight.tsx` + components).
5. Add app-level unit tests in `apps/cmdos/tests/` and verify with `pnpm typecheck`, `pnpm lint`, `pnpm build`, and test suites.
