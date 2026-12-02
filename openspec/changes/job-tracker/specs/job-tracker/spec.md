# Spec Delta

## Purpose

Manages a member's daily senior job search pipeline across five stages with quick Indian job-source tagging, best-effort URL autofill, repeat-job detection, colour-coded local-date follow-ups, one-time per-job stage XP rewards, and responsive desktop and mobile workflows.

## ADDED Requirements

### Requirement: Quick-pick job sources with colour tags
The system SHALL provide quick-pick source choices for `LinkedIn`, `Indeed`, `IIM Jobs`, `Naukri`, `Company Career Websites`, `Recruiter Headhunts`, `Executive Referrals`, and `Other`, display a distinct colour-coded source tag on each job card, allow editing source in job details, and map legacy source labels cleanly.

#### Scenario: Creating a job with a quick-pick source
- **WHEN** a member selects `IIM Jobs` from the quick-pick source choices and saves a job
- **THEN** the new card is stored with source `IIM Jobs` and displays the `IIM Jobs` colour tag on the pipeline view

#### Scenario: Viewing and editing source on an existing card
- **WHEN** a member opens a job created with a legacy source label (such as `Referral`, `Company website`, or `Recruiter`) or edits its source in job details
- **THEN** the card renders a matching colour tag and saves updated source selections

### Requirement: Automatic source detection and best-effort job post autofill
When a member enters a job URL, the system SHALL immediately auto-select the matching source choice from the URL hostname and provide best-effort public metadata extraction for role, company, and job description with a non-blocking fallback to manual entry.

#### Scenario: Pasting a known job board URL
- **WHEN** a member pastes a URL from `linkedin.com`, `iimjobs.com`, `naukri.com`, or `indeed.*`
- **THEN** the matching source chip is selected automatically without requiring manual dropdown navigation

#### Scenario: Extracting details from an accessible company career page
- **WHEN** a member triggers URL autofill on a public career page that exposes structured job posting or OpenGraph metadata
- **THEN** the form populates available role, company, and job description fields for review before saving

#### Scenario: Falling back when a portal blocks automated fetching
- **WHEN** an external job site rejects, times out, or hides job details behind login or bot walls
- **THEN** the system informs the member calmly that details could not be pulled automatically and lets them complete all fields manually

### Requirement: Full job post link and description persistence
The system MUST allow members to save and update a job link alongside the full pasted job description (up to 20,000 characters) so job context remains preserved even if the external listing changes or expires and stays available for AI analysis and resume tailoring.

#### Scenario: Saving full job description text
- **WHEN** a member pastes up to 20,000 characters into the job description field and saves or edits a job card
- **THEN** the full description text is persisted on the job record and remains readable in the detail view and downstream AI actions

### Requirement: Five-stage job search pipeline with optional closed outcomes
The system SHALL organize jobs into five ordered stages (`Saved`, `Applied`, `Interview`, `Offer`, and `Closed`), migrate legacy seven-stage records while preserving prior round context, and allow optional `Closed` outcome recording in job details without interrupting stage moves.

#### Scenario: Advancing jobs across the five stages
- **WHEN** a member creates a new job (defaulting to `Saved`) or moves a card across `Saved`, `Applied`, `Interview`, `Offer`, and `Closed`
- **THEN** pipeline columns, tabs, KPIs, and stage history reflect only the five canonical stages

#### Scenario: Migrating legacy seven-stage records
- **WHEN** existing records hold `wishlist`, `phone_screen`, or `final_round` stages
- **THEN** `wishlist` maps to `Saved` and `phone_screen` or `final_round` maps to `Interview` while preserving the prior round name in the card's history or notes

#### Scenario: Moving a job to Closed without modal friction
- **WHEN** a member moves a job into `Closed`
- **THEN** the stage transition completes immediately without a blocking outcome modal, and the member can optionally select an outcome (such as offer accepted, declined, rejected, or cancelled) inside the job detail panel

### Requirement: Two-tier repeat job detection
When adding a job, the system SHALL check existing cards using normalized URL and normalized company-plus-role matching, displaying an actionable duplicate warning for active matches and a lighter informational notice for closed matches.

#### Scenario: Matching an active card by URL or company and role
- **WHEN** a member enters a URL or `company` and `role` matching an existing card in `Saved`, `Applied`, `Interview`, or `Offer` (ignoring URL tracking parameters, trailing slashes, casing, and extra whitespace)
- **THEN** the form displays a warning naming the existing role, company, and stage (for example, `"You already have an active card for Senior Director at Google in your Interview stage."`) with actions to open the existing card or add the new card anyway

#### Scenario: Member chooses to open the existing card
- **WHEN** the member clicks `Open existing` on an active duplicate warning
- **THEN** the add-job flow closes without creating a duplicate and opens the existing job card's detail panel

#### Scenario: Matching a previously closed card
- **WHEN** a member enters a URL or `company` and `role` matching only a card in `Closed`
- **THEN** the form displays a softer informational notice indicating when that role was previously closed while allowing the member to continue saving the new card without blocking

### Requirement: Notes and colour-coded local-date follow-up indicators
The system SHALL preserve freeform notes and timestamped note logs on each job while displaying a colour-coded follow-up badge on cards (`green` for upcoming, `amber` for due today, `red` for overdue) evaluated against the member's local calendar date and kept visually distinct from stage-age indicators.

#### Scenario: Rendering follow-up urgency colours by local calendar date
- **WHEN** a non-closed job card has a `follow_up_date` after today, equal to today, or before today in the member's local calendar date
- **THEN** the card displays a labelled follow-up badge in green, amber, or red respectively while keeping the days-in-stage indicator visually separate

#### Scenario: Suppressing overdue urgency on closed cards
- **WHEN** a job card is in the `Closed` stage with a past `follow_up_date`
- **THEN** the card does not display an overdue red alert or count toward active follow-ups due

### Requirement: One-time XP rewards per job stage
The system MUST award stage progression XP (`Applied`, `Interview`, `Offer`) at most once per rewarded stage for each individual job record, regardless of how many times the card is created, moved backward, or moved forward again.

#### Scenario: Earning XP on a job's first entry to a rewarded stage
- **WHEN** a job reaches `Applied` (+30 XP), `Interview` (+50 XP), or `Offer` (+100 XP) for the first time (either on creation or stage move)
- **THEN** the system awards that stage's XP once, records the stage as rewarded on that job, and displays the earned XP feedback (including Offer celebration)

#### Scenario: Moving a card back and forth across already-rewarded stages
- **WHEN** a member moves a job from `Interview` back to `Applied` or `Saved` and later moves it back to `Interview` or `Offer` after that stage was already rewarded on that job
- **THEN** the stage updates normally, zero additional XP is awarded, and no XP-earned toast or Offer XP bonus banner claims new points

### Requirement: Responsive desktop drag-and-drop board and mobile stage tabs
On wide viewports (`>= 1024px`), the system SHALL display a five-column board supporting stage-to-stage drag-and-drop alongside accessible quick-move controls; on narrower viewports (`< 1024px`), it SHALL render top stage tabs with card counts, full-width cards, tap-friendly move menus, and single-column detail and creation drawers.

#### Scenario: Dragging a card between stages on desktop
- **WHEN** a member drags a job card on a wide viewport (`>= 1024px`) and drops it onto another stage column
- **THEN** the card moves to the target stage immediately with optimistic feedback and persists the stage change

#### Scenario: Navigating and moving cards on a phone viewport
- **WHEN** a member opens the Job Tracker on a viewport narrower than `1024px`
- **THEN** the pipeline displays scrollable or tappable stage tabs across the top with per-stage counts, renders full-width cards for the active tab, and provides a tap-friendly stage move menu instead of a horizontally scrolling multi-column board
