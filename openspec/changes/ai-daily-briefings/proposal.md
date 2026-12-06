# Proposal

## Why

The dashboard's **Intelligence Briefing** (`Today's Brief · from Deepa`) and **AI Strategist** card currently render hardcoded static lookup copy (`PILLARS`, `EDGE_MAP`, `pillarAction`) that ignores live member activity across Job Tracker follow-ups, 90-day goals and milestones, weekly reviews, career proofs, and courses. Turning briefings into a real, cached AI synthesis grounded in each member's live career telemetry makes the dashboard's daily guidance genuinely personalized, timely, and actionable without adding LLM latency to page loads.

## What Changes

- **AI-generated daily briefings in Deepa's coaching voice (`daily-briefings`):** Replace hardcoded briefing lookup templates in `TodaysBrief` with a structured AI-generated daily brief that preserves the `"Today's Brief · from Deepa"` persona and layout (`Focus today`, `Where you stand`, `Your edge this week`, and closing nudge) while synthesizing real member context from Supabase.
- **Unified AI Strategist summary from the same daily call:** Hydrate the dashboard's **AI Strategist** card from the same daily AI briefing generation so both dashboard intelligence surfaces stay coherent and live without duplicating LLM calls, and route its `"Open AI Hub ->"` action directly to the AI Career Strategist copilot (`/ai/career-strategist`).
- **IST-day caching with one rate-limited manual refresh:** Lazily generate and persist one briefing per authenticated active member per `Asia/Kolkata` (IST) calendar day so repeat dashboard visits load instantly, and support up to one manual refresh per IST day when a member wants an updated read after logging new activity.
- **Allowlisted actionable deep links:** Allow briefing rows (`Focus today`, `Your edge this week`) to attach validated internal navigation or dashboard-modal targets (such as `/jobs`, `/missions`, `/courses`, `/resume-studio`, `/ai/career-strategist`, a specific C.A.R.E.E.R. engine modal, 90-day goal editor, Achievement Vault dialog, or Weekly Review dialog).
- **Non-blocking loading, onboarding gate, and resilient fallback:** Load the briefing asynchronously so the rest of the dashboard renders immediately, skip LLM calls for members who have not finished onboarding, strip sensitive PII (such as email and full contact details) from prompt inputs, and fall back to a deterministic signal-aware summary without caching errors if the AI provider is unavailable or times out.

## Capabilities

### New Capabilities
- `daily-briefings`: Personalized AI-generated daily intelligence briefings and unified dashboard strategist summary cached per active member per IST calendar day, with sanitized live telemetry context, allowlisted action links, one-per-day manual refresh enforcement, and non-cached deterministic fallback on AI errors.

### Modified Capabilities
<!-- No existing specifications under openspec/specs/ change requirements; access-enforcement applies automatically to the new briefing endpoints and RLS-protected table, and cpi-scoring/foundation-milestones remain unchanged since briefings only read member state. -->

## Impact

- **Database & Types (`packages/supabase`):** New migration adding a `user_briefings` table (keyed by `(user_id, ist_date)` with `refresh_count`, structured briefing payload, and active-member RLS policies) plus atomic RPC/service-role write support and regenerated TypeScript database types.
- **Server & AI Layer (`apps/cmdos/src/lib`):** New briefing server functions (`getDailyBriefing`, `refreshDailyBriefing`), sanitized cross-table telemetry loader, structured Zod schema for `generateAiObject`, allowlisted CTA target resolver, and deterministic signal-aware fallback builder.
- **Dashboard UI (`apps/cmdos/src/components/dashboard`, `apps/cmdos/src/routes/_authenticated/index.tsx`):** Updated `TodaysBrief` component with asynchronous loading state, actionable CTA links, and `1/day` manual refresh control; updated `AI Strategist` card and dashboard action callbacks (`CareerExecutionEngine` / `EngineModal`) to handle briefing deep links.
