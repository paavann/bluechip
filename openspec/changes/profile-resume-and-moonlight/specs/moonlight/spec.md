# Spec Delta

## Purpose

Provides an unlimited side-income discovery and launch workspace (`/moonlight`) that combines a member's saved Profile Resume, CareerOS telemetry, and moonlighting calibration into nine structured discovery/execution services alongside a contextual Moonlight Coach chat.

## ADDED Requirements

### Requirement: Moonlight navigation entry and workspace gating
The primary navigation SHALL expose a `Moonlight` entry routing to `/moonlight`, accessible strictly to authenticated active allowlist members, and guiding members without a saved Profile Resume to attach one inline without leaving `/moonlight`.

#### Scenario: Active member with saved Profile Resume opens Moonlight
- **WHEN** an active member who has already attached a Profile Resume navigates to `/moonlight`
- **THEN** the workspace loads immediately with their saved resume status, calibration state, structured services, and saved pathways

#### Scenario: Member without Profile Resume opens Moonlight
- **WHEN** an active member with no Profile Resume opens `/moonlight`
- **THEN** the workspace prompts them to attach their PDF resume inline (saving directly to Profile) before running Opportunity Radar or resume-dependent services

### Requirement: Unified CareerOS context and Moonlight calibration
Moonlight SHALL combine the member's saved Profile Resume and live CareerOS telemetry (role, industry, experience, city, C.A.R.E.E.R. area scores, Career Proofs, and compensation benchmarks) with persisted Moonlight calibration preferences (weekly hours, monthly extra-income target, visibility comfort, day-job constraints, and preferred work styles).

#### Scenario: Saving Moonlight calibration preferences
- **WHEN** a member sets weekly hours, target monthly income, visibility preference (stealth vs. public), and day-job constraints in Moonlight calibration
- **THEN** those preferences persist to their account and immediately inform subsequent service runs and coach replies

#### Scenario: Existing CareerOS signals enrich recommendations
- **WHEN** a member runs Moonlight services after logging Career Proofs or C.A.R.E.E.R. pillar checks
- **THEN** Moonlight reads those live signals alongside the Profile Resume without requiring re-entry

### Requirement: Opportunity Radar and Skill Monetization Audit services
Moonlight SHALL provide an **Opportunity Radar** generating 6–10 ranked side-income pathways matched to the member's resume and constraints across multiple monetization formats, plus a **Skill Monetization Audit** identifying highest-value resume skills and small upskill bridges.

#### Scenario: Generating ranked moonlighting pathways via Opportunity Radar
- **WHEN** a member with a saved Profile Resume runs Opportunity Radar
- **THEN** the service returns 6 to 10 concrete side-income options spanning diverse categories (such as advisory, freelance consulting, coaching, audits, workshops, and digital assets) with fit rationale, estimated earning range, time fit, and risk level

#### Scenario: Running the Skill Monetization Audit
- **WHEN** a member invokes the Skill Monetization Audit service
- **THEN** the service identifies top monetizable skills from their resume, explains who pays for each, and surfaces small adjacent skill or positioning gaps that unlock higher pricing

### Requirement: Offer packaging, rate modeling, and positioning services
Moonlight SHALL provide dedicated interactive services for **Offer & Package Builder** (three sellable tiers), **Rate & Income Modeler** (hourly/project/retainer rates and hours-to-goal math), and **Side-Hustle Bio & Page Copy** (independent bio, LinkedIn Services blurb, and value pitch).

#### Scenario: Building a three-tier offer package for an opportunity
- **WHEN** a member runs Offer & Package Builder on a discovered or saved pathway
- **THEN** the service produces three concrete packages (starter audit, fixed-scope sprint, and monthly retainer) with scope boundaries, deliverables, and buyer outcomes

#### Scenario: Modeling rates against weekly capacity and income target
- **WHEN** a member runs Rate & Income Modeler with their experience and weekly hours
- **THEN** the service outputs realistic hourly, project, and retainer bands alongside the exact client/hour math required to hit their monthly side-income target

#### Scenario: Generating side-hustle positioning copy
- **WHEN** a member runs Side-Hustle Bio & Page Copy
- **THEN** the service generates copy-ready consulting bio variants, a LinkedIn Services blurb, and a concise pitch tailored to their visibility setting

### Requirement: Go-to-market, day-job safety, and 30-day launch tracking services
Moonlight SHALL provide dedicated services for **Buyer (ICP) & Platform Finder**, **Outreach & Proposal Kit** grounded in Career Proofs, **Day-Job Safety & Weekly Planner**, and **Saved Paths & 30-Day Launch Tracker** with checkable milestones.

#### Scenario: Finding ideal buyers and curated platforms
- **WHEN** a member runs Buyer & Platform Finder for a pathway
- **THEN** the service returns target buyer personas, exact buyer search criteria, and curated external platforms or communities suited to their niche

#### Scenario: Generating outreach scripts and proposal from Career Proofs
- **WHEN** a member runs Outreach & Proposal Kit
- **THEN** the service produces warm-network messages, cold outreach variants, discovery call questions, and a 1-page proposal outline citing only verified experience and logged Career Proofs

#### Scenario: Assessing day-job safety and blocking weekly hours
- **WHEN** a member runs Day-Job Safety & Weekly Planner
- **THEN** the service surfaces conflict-of-interest and NDA guardrails (non-advisory checklist) plus a realistic weekly time-blocking plan fitting their stated hours around full-time work

#### Scenario: Saving an opportunity and tracking 30-day launch milestones
- **WHEN** a member saves a discovered pathway to their launch tracker and marks sprint steps complete
- **THEN** the saved pathway and milestone completion state persist across reloads

### Requirement: Persistent contextual Moonlight Coach chat system
Moonlight SHALL provide an integrated persistent **Moonlight Coach** chat system backed by member-scoped conversation history and pre-hydrated with the member's saved Profile Resume, CPI breakdown, Career Proofs, Moonlight calibration, and currently active opportunity pathway.

#### Scenario: Asking the Moonlight Coach follow-up questions
- **WHEN** a member opens the Moonlight Coach chat and sends a message while inspecting a pathway
- **THEN** the assistant streams a response grounded in their resume, calibration, and active pathway and persists the thread in conversation history

#### Scenario: Resuming an earlier Moonlight Coach conversation
- **WHEN** a member returns to `/moonlight` and selects a prior Moonlight Coach thread
- **THEN** previous messages load cleanly and new turns continue with up-to-date profile and resume context

### Requirement: Unlimited active-member access without CPI or Coin side effects
All nine Moonlight structured services and the Moonlight Coach chat MUST remain unlimited for active allowlist members without daily caps or Career Coin deductions, and Moonlight activity MUST NOT alter `profiles.cpi_score`, `career_scores`, or `xp_events`.

#### Scenario: Running multiple Moonlight services without Coin charges
- **WHEN** an active member runs Opportunity Radar, multiple launch services, and Moonlight Coach chats repeatedly in a single day
- **THEN** all requests succeed without consuming Career Coins or daily resume check credits

#### Scenario: Moonlight interactions preserve CPI and Career Coins
- **WHEN** a member saves calibration preferences, bookmarks a pathway, or completes 30-day launch milestones
- **THEN** `profiles.cpi_score`, six-pillar `career_scores`, and Career Coin balances remain unchanged
