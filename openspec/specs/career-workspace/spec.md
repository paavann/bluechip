# career-workspace Specification

## Purpose

Moves the `/career` diagnostic workspace into the authenticated BlueChip Member experience so every pillar check and Evidence Vault update immediately recalculates dashboard CPI and awards canonical progress rewards.

## Requirements

### Requirement: Authenticated-only access for /career workspace
The system SHALL serve `/career` strictly under authenticated active-member access enforcement, removing the shared access-code gate and `localStorage` member identifier so `/career` binds directly to the signed-in member's account.

#### Scenario: Active signed-in member opens `/career`
- **WHEN** an active signed-in member navigates to `/career`
- **THEN** the workspace loads directly for their authenticated account with no access-code prompt

#### Scenario: Unauthenticated or locked-out visitor requests `/career`
- **WHEN** an unauthenticated visitor or paused/expired member requests `/career` or its server functions
- **THEN** access is denied and the client redirects to `/login` per active membership enforcement

### Requirement: Assessment checks on /career and Dashboard share canonical score state
When a member completes any pillar assessment on `/career` or through the Dashboard engine modal, the system SHALL persist the `1–100` area score to `career_scores`, mark that pillar as checked, recalculate `profiles.cpi_score` as the six-area plain average, and refresh client queries immediately.

#### Scenario: Completing an assessment on `/career` updates Dashboard at once
- **WHEN** a member submits a `/career` pillar assessment producing score `84`
- **THEN** `career_scores` for that pillar updates to `84`, `profiles.cpi_score` recalculates immediately, and returning to `/` or `/profile` displays the new area score and CPI without reload

#### Scenario: Dashboard engine updates reflect inside `/career`
- **WHEN** a member completes an engine check from `/` and later opens `/career`
- **THEN** `/career` displays the current persisted `1–100` score and overall six-area CPI

### Requirement: Unified CPI calculation inside /career
The `/career` workspace SHALL display the six-area plain-average CPI (`Math.round(sum / 6)`) rather than averaging only the subset of pillars completed inside `/career`.

#### Scenario: Viewing `/career` with one freshly completed assessment
- **WHEN** a member completes one `/career` assessment while the remaining five areas hold their baseline scores
- **THEN** the `/career` CPI summary displays the six-area average consistent with the main dashboard

### Requirement: Canonical weekly pillar-check rewards apply to /career assessments
When a member completes a valid assessment on `/career`, the system SHALL invoke the server-enforced `pillar_check` reward (`+50 XP`, `+10 Coins`, once per pillar per IST week within the `250 XP / 50 Coins` daily cap) shared with Dashboard pillar checks.

#### Scenario: First check of a pillar this week from `/career`
- **WHEN** a member completes the Clarity assessment on `/career` for the first time in the current IST week
- **THEN** the member receives up to `+50 XP` and `+10 Coins` (subject to daily caps) and sees reward confirmation

#### Scenario: Checking the same pillar on both `/career` and Dashboard in one week
- **WHEN** a member completes Clarity on `/career` and then re-runs Clarity on Dashboard within the same IST week
- **THEN** the second check updates the score and CPI normally with `0 XP` and `0 Coins` awarded
