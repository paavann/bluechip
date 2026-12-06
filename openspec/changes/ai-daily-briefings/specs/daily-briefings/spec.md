# Spec Delta

## Purpose

Provides AI-generated daily intelligence briefings in Deepa's coaching voice (`Today's Brief · from Deepa`) and a unified dashboard `AI Strategist` summary synthesized from each member's live career telemetry, cached per `Asia/Kolkata` (IST) calendar day with allowlisted action links, one-per-day manual refresh control, and deterministic fallback resilience.

## ADDED Requirements

### Requirement: Personalized daily intelligence briefing grounded in live member telemetry
When an active onboarded member visits the Command Center dashboard, the system SHALL present a daily intelligence briefing preserving the `"Today's Brief · from Deepa"` header and four-part structure (`Focus today`, `Where you stand`, `Your edge this week`, and a closing nudge) generated in Deepa's executive coaching voice from the member's live profile, area scores, active goal and milestones, job pipeline follow-ups, weekly review blockers, career proofs, and daily progress.

#### Scenario: First dashboard visit of the IST day generates a personalized brief
- **WHEN** an active onboarded member opens the Command Center dashboard and no cached briefing exists for their account on the current IST calendar date
- **THEN** the system synthesizes a structured briefing grounded in their live career telemetry and displays `"Today's Brief · from Deepa"` with personalized `Focus today`, `Where you stand`, `Your edge this week`, and closing nudge copy

#### Scenario: Briefing reflects real job follow-ups and weekly review blockers
- **WHEN** an active member has due or overdue job follow-ups or saved blockers in their latest weekly review
- **THEN** the generated briefing incorporates those concrete signals into its guidance rather than generic onboarding templates

### Requirement: IST-day briefing caching and non-blocking dashboard rendering
The system SHALL cache each generated daily briefing per member per `Asia/Kolkata` (IST) calendar date so subsequent dashboard visits on the same IST day return the cached brief immediately without re-invoking AI generation, and SHALL load the briefing asynchronously so the primary Command Center shell, CPI card, and execution tools render immediately without waiting for AI generation.

#### Scenario: Repeat dashboard visits on the same IST day use cached brief
- **WHEN** an active member reloads or revisits the Command Center dashboard later on the same IST calendar date
- **THEN** the system returns the cached briefing immediately without invoking the AI provider again

#### Scenario: New IST calendar day generates a fresh brief
- **WHEN** an active member visits the dashboard after `00:00 IST` on a new calendar date
- **THEN** the system generates and caches a fresh briefing for the new IST date reflecting updated career state

#### Scenario: Dashboard renders immediately during first-visit generation
- **WHEN** an active member visits the dashboard for the first time on an IST day and AI generation is in progress
- **THEN** the dashboard header, Career Power Index card, and execution sections render immediately while the briefing area displays a loading state and hydrates upon completion

### Requirement: Unified AI Strategist dashboard summary
The dashboard's `AI Strategist` card SHALL display the strategic headline and immediate next step produced alongside the daily briefing (from the same single AI generation rather than a separate AI request) and SHALL route members directly to the AI Career Strategist workspace (`/ai/career-strategist`).

#### Scenario: AI Strategist card stays synchronized with the daily briefing
- **WHEN** the daily briefing loads or refreshes on the dashboard
- **THEN** the `AI Strategist` card renders the AI-generated headline and next step from that same briefing payload rather than hardcoded pillar-template text

#### Scenario: Opening the strategist workspace from the dashboard card
- **WHEN** a member clicks the action button in the `AI Strategist` card
- **THEN** the client navigates directly to `/ai/career-strategist`

### Requirement: Rate-limited manual briefing refresh (1 per IST day)
Each active member SHALL be allowed at most `1` manual briefing refresh per `Asia/Kolkata` (IST) calendar day to re-generate today's briefing after updating their jobs, goals, proofs, weekly review, or area scores; once used, additional manual refreshes on the same IST day SHALL be disallowed until midnight IST, and failed refresh attempts SHALL neither consume the daily refresh allowance nor overwrite the existing cached briefing.

#### Scenario: Successful manual refresh updates today's cached briefing
- **WHEN** an active member with a cached briefing for the current IST day triggers a manual refresh and has not yet refreshed today
- **THEN** the system re-reads live telemetry, generates a new structured briefing, overwrites today's cached record, increments the IST day's refresh count to `1`, and disables further manual refreshes until `00:00 IST`

#### Scenario: Second manual refresh attempt on the same IST day is blocked
- **WHEN** a member who has already used their `1` manual refresh on the current IST calendar date attempts another refresh
- **THEN** the UI indicates the daily refresh limit has been reached and the server rejects any extra refresh request without calling the AI provider

#### Scenario: Failed manual refresh preserves cached brief and refresh allowance
- **WHEN** a member triggers their allowed manual refresh and the AI provider fails or times out
- **THEN** the system retains the previously cached daily briefing, leaves the daily refresh allowance unconsumed (`0 / 1` used), and surfaces a non-destructive error notice

### Requirement: Allowlisted actionable deep links inside briefings
Briefing rows (`Focus today` and `Your edge this week`) MAY include a validated action button mapped strictly from an allowlisted set of internal application targets (Job Tracker, Missions, Courses, Resume Studio, AI Career Strategist, a specific C.A.R.E.E.R. area modal, 90-day goal dialog, Achievement Vault dialog, or Weekly Review dialog) and MUST strip or ignore any unrecognized or external URL targets before display or persistence.

#### Scenario: Clicking an allowlisted briefing action opens the relevant surface
- **WHEN** a generated briefing row includes an allowlisted target such as Job Tracker or a specific C.A.R.E.E.R. engine modal
- **THEN** the row displays a contextual action link that navigates to that route or opens that dashboard modal directly

#### Scenario: Invalid or unrecognized action target is safely discarded
- **WHEN** raw AI output includes an unknown action target or external URL
- **THEN** server validation discards the invalid target while preserving the briefing text cleanly

### Requirement: Onboarding gate, PII minimization, and non-cached resilient fallback
The system SHALL skip AI briefing generation until a member has completed onboarding, SHALL exclude personal contact identifiers (such as email address, last name, and recruiter contact strings) from AI briefing prompts, and upon any AI configuration error, timeout, or invalid model output SHALL return a deterministic signal-aware fallback computed from live member telemetry without persisting that fallback as today's cached AI briefing.

#### Scenario: Member has not completed onboarding
- **WHEN** a signed-in member whose onboarding is incomplete opens the dashboard
- **THEN** no AI briefing call is executed and no daily briefing cache row is created

#### Scenario: AI provider unavailable or returns invalid output
- **WHEN** the AI provider is unconfigured, rate-limited, timed out, or returns unparseable output during initial daily briefing load
- **THEN** the dashboard renders a deterministic signal-aware briefing from the member's live scores, goal timeline, and completions without failing the page, and does not cache the fallback row so a later visit retries AI generation

#### Scenario: Personal contact identifiers omitted from prompt payload
- **WHEN** the server constructs the telemetry snapshot for AI briefing generation
- **THEN** email addresses, last names, and recruiter contact fields are excluded from the prompt payload

### Requirement: Active membership enforcement on briefing data and endpoints
Every briefing read or refresh endpoint and the persisted briefing storage MUST enforce active allowlist membership and user ownership consistent with `access-enforcement`, blocking paused or expired members from generating or reading briefings and preventing direct client tampering with cached rows or refresh counters.

#### Scenario: Paused or expired member requests or refreshes a briefing
- **WHEN** a member whose membership is `paused` or `expired` calls the daily briefing read or refresh endpoint
- **THEN** access is rejected with `MEMBERSHIP_PAUSED` or `MEMBERSHIP_EXPIRED` before reading telemetry or invoking the AI provider

#### Scenario: Direct database access restricted by row-level security
- **WHEN** an authenticated client queries persisted daily briefing records directly
- **THEN** row-level security allows reading only the caller's own records while active, and blocks direct client inserts or updates to the cached briefing or refresh counter
