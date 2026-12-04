# Spec Delta

## Purpose

Provides a zero-storage Private Resume Studio where authenticated members upload PDF resumes for fast, ephemeral scoring, automatic Q-STAR bullet rewrites, Job Tracker / JD tailoring, and IST daily quota management (`2` free checks/day plus Career Coin unlocks) without storing resume files, extracted text, or feedback anywhere.

## ADDED Requirements

### Requirement: Zero-storage PDF resume processing
The system SHALL provide a dedicated Resume Studio route (`/resume-studio`) that processes uploaded PDF files strictly in temporary memory, discards the PDF, extracted text, target job inputs, and AI output immediately after analysis, and MUST NEVER persist resume files, extracted text, or review results to disk, cloud storage, database tables, browser storage, URL parameters, or logs.

#### Scenario: Analyzing an uploaded PDF without server or database persistence
- **WHEN** an active member uploads a valid text-selectable PDF resume and runs a check
- **THEN** the system extracts text and structural layout signals in temporary browser memory, sends the payload in-memory for stateless server analysis, renders the results in ephemeral page state, records only a content-free daily check usage count (`user_id` and `ist_date`), and writes zero records to `ai_conversations`, `ai_messages`, cloud storage, disk, or browser storage

#### Scenario: Rejecting unreadable, encrypted, or image-only PDFs before quota consumption
- **WHEN** a member drops a non-PDF file, password-protected PDF, corrupted PDF, or scanned image-only PDF with insufficient selectable text
- **THEN** the system rejects the file locally before invoking AI analysis, displays a clear prompt requesting a text-selectable PDF, and consumes zero daily checks or Career Coins

### Requirement: Zero-Storage Privacy Guarantee banner and legacy route replacement
The Resume Studio upload screen SHALL prominently display `"Zero-Storage Privacy Guarantee: Your resume is processed in temporary memory and is never stored on our servers. Your data is discarded immediately after analysis."`, and the system SHALL route Profile's `"My Resume"` shortcut, AI Hub's `"AI Resume Reviewer"`, and `/ai/resume-reviewer` into `/resume-studio` instead of the database-persisted chat flow.

#### Scenario: Viewing the Privacy Guarantee before uploading a resume
- **WHEN** an active member navigates to `/resume-studio` (from the navigation sidebar, Profile's `"My Resume"` shortcut, AI Hub, or Job Tracker)
- **THEN** the upload screen prominently displays `"Zero-Storage Privacy Guarantee: Your resume is processed in temporary memory and is never stored on our servers. Your data is discarded immediately after analysis."`

#### Scenario: Replacing legacy persisted resume-reviewer chat and Profile placeholder
- **WHEN** a member clicks `"My Resume"` on `/profile`, selects `"AI Resume Reviewer"` in AI Hub, or navigates directly to `/ai/resume-reviewer`
- **THEN** the member is routed to `/resume-studio` instead of the database-persisted chat view or `"coming soon"` toast

### Requirement: Four-criterion resume score, summary, and top three fixes
For every valid resume check, the system SHALL evaluate the resume across four criteria—results with numbers, confident tone, clear layout, and fit for the field—and return an overall score from `1` to `100`, criterion-level breakdown, a short summary, and the top `3` fixes needed, without altering the member's persisted `career_scores` or `cpi_score`.

#### Scenario: Receiving structured resume scoring and top three fixes
- **WHEN** a member submits a valid resume PDF for analysis
- **THEN** the results view displays an overall `1–100` score, scores/feedback across results with numbers, confident tone, clear layout, and fit for the field, a concise summary, and `3` prioritized fixes while leaving `profiles.cpi_score` and `career_scores` unchanged

### Requirement: Automatic weak-line detection and side-by-side Q-STAR rewrites
The system SHALL automatically identify the `3` to `4` weakest lines or bullets in the uploaded resume and rewrite each into a quantified Q-STAR statement (*Quantified Situation, Task, Action, and Result*), displaying original (`Before`) and rewritten (`After`) versions side by side with copy support.

#### Scenario: Viewing side-by-side Q-STAR rewrites
- **WHEN** a resume check completes
- **THEN** the results display `3` to `4` detected weak lines paired side by side with quantified Q-STAR `After` rewrites and copy actions

### Requirement: Job description matching without fabricated experience
The system SHALL allow members to either paste a job description (with optional company and role) or choose a saved job from their Job Tracker before running a check, and when job context is present MUST return a match percentage (`0–100%`), matching strengths/keywords, missing skills requested by the role, and concrete suggested resume edits that improve alignment without inventing or fabricating experience.

#### Scenario: Tailoring against a pasted job description
- **WHEN** a member pastes a job description into Resume Studio, uploads their PDF, and runs the check
- **THEN** alongside the score and Q-STAR rewrites, the results show a match percentage, matching strengths/keywords, missing skills, and specific honest edits grounded strictly in the member's actual resume experience

#### Scenario: Selecting a saved Job Tracker role inside Resume Studio
- **WHEN** a member selects an existing job from the Job Tracker selector inside Resume Studio
- **THEN** that job's company, role, and saved job description populate the in-memory target job inputs for matching

### Requirement: One-click Tailor Resume integration from Job Tracker within 10 seconds
Every Job Tracker card (on desktop board columns, mobile stage tabs, and the job detail panel) SHALL provide a `Tailor Resume` button that opens `/resume-studio` with that job's company, role, and saved job description pre-filled so dropping a PDF delivers complete results in under `10` seconds under normal network/model conditions.

#### Scenario: Launching Resume Studio from a Job Tracker card with a saved description
- **WHEN** a member clicks `Tailor Resume` on a Job Tracker card that has a saved `jd_text`
- **THEN** Resume Studio opens with that job's `company`, `role`, and `jd_text` pre-filled, and uploading a PDF returns the score, Q-STAR rewrites, and job match analysis in under `10` seconds

#### Scenario: Launching Resume Studio from a Job Tracker card with no saved description
- **WHEN** a member clicks `Tailor Resume` on a Job Tracker card whose `jd_text` is empty
- **THEN** Resume Studio opens with that job's `company` and `role` pre-filled and prompts for a pasted job description without blocking a general resume check

### Requirement: Daily free check limit (2 per IST day) and 50 Career Coin unlock
Each active member SHALL receive `2` free full resume checks per `Asia/Kolkata` (IST) calendar day resetting at midnight IST; once `2` free checks are used on the current IST day, additional same-day checks SHALL consume a held `extra_resume_checks` Coin Store credit or allow an inline `50 Career Coins` spend directly inside Resume Studio (logged to Transaction History), and neither free checks nor Coins/credits SHALL be consumed if extraction or AI analysis fails.

#### Scenario: Using the two free daily checks and resetting at midnight IST
- **WHEN** an active member runs `2` successful resume checks on the same IST calendar day
- **THEN** both checks run free of charge, remaining free checks read `0 / 2` with a midnight IST reset notice, and after `00:00 IST` the member receives `2` free checks again

#### Scenario: Consuming a pre-purchased Extra Resume Check credit
- **WHEN** a member has exhausted `2 / 2` free checks today and holds at least `1` `extra_resume_checks` credit purchased from the Coin Store
- **THEN** running another check consumes `1` stored credit atomically without charging an additional `50 Coins`

#### Scenario: Unlocking an extra check inline for 50 Career Coins
- **WHEN** a member has `0` free checks remaining today, `0` stored `extra_resume_checks` credits, and at least `50` Career Coins, and triggers `"Spend 50 Coins & Run Check"` inside Resume Studio
- **THEN** `50` Career Coins are deducted atomically, a `spend` transaction is recorded in `xp_events`, and the analysis runs immediately without navigating away or losing the in-memory PDF or job description

#### Scenario: Insufficient Career Coins after exhausting free daily checks
- **WHEN** a member has `0` free checks remaining today, `0` stored `extra_resume_checks` credits, and fewer than `50` Career Coins
- **THEN** the check action is blocked before calling AI, showing how many more Coins are needed (`50 - currentCoins`) alongside the midnight IST reset notice

#### Scenario: AI error preserves free checks and Career Coins
- **WHEN** a member triggers a check (free, stored credit, or inline `50 Coins`) and the AI provider fails or returns an invalid response
- **THEN** the system displays a clear error without deducting a daily free check, decrementing `extra_resume_checks`, or debiting `50` Career Coins

### Requirement: Active membership enforcement on Resume Studio
Every Resume Studio route interaction and server analysis endpoint MUST enforce active allowlist membership so paused or expired members are locked out immediately consistent with `access-enforcement`.

#### Scenario: Paused or expired member attempts to run a resume check
- **WHEN** a paused or expired member navigates to `/resume-studio` or posts to the Resume Studio server analysis endpoint
- **THEN** the server rejects the request with `MEMBERSHIP_PAUSED` or `MEMBERSHIP_EXPIRED` and executes no AI call
