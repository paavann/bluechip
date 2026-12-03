# foundation-milestones Specification

## Purpose

Unifies the Command Center Career Proof Bank and `/career` Achievement Vault into one user-scoped proof repository and evaluates all three foundation milestones live from verified member activity.

## Requirements

### Requirement: Unified Achievement Vault across Dashboard and /career
The system SHALL store all Command Center Career Proof Bank items and `/career` Achievement Vault entries in one user-scoped repository (`career_proofs`) so creations, edits, and deletions on either surface appear immediately in both views and share canonical `career_proof` rewards (`+25 XP`, `+5 Coins`, up to 3 newly created entries per IST day).

#### Scenario: Saving a polished achievement on `/career` syncs to Dashboard
- **WHEN** a member drafts and saves an achievement in `/career`'s Achievement Vault within the daily limit
- **THEN** the entry appears in the Command Center's proof list, grants `+25 XP` and `+5 Coins` (subject to daily caps), and persists across reloads

#### Scenario: Editing or deleting a proof on Dashboard syncs to `/career`
- **WHEN** a member edits or deletes a proof item on the Command Center
- **THEN** `/career`'s Achievement Vault reflects the updated or removed entry immediately without duplicating rewards

### Requirement: Achievement Vault changes recalculate Evidence score and CPI immediately
When a member adds, edits, or deletes an entry in the unified Achievement Vault, the system SHALL recalculate the Evidence area score and `profiles.cpi_score` immediately so Dashboard, `/career`, Profile, and `/tools` display the updated score at once.

#### Scenario: Adding a quantified achievement updates Evidence and CPI
- **WHEN** a member saves a new quantified achievement in the Achievement Vault
- **THEN** the system recalculates the Evidence score, updates `profiles.cpi_score` as the six-area plain average, and refreshes visible CPI counters immediately

### Requirement: Career Checkup milestone requires all six real area checks
The Career Checkup milestone SHALL evaluate as complete only when all six career areas (`clarity`, `authority`, `reach`, `evidence`, `energy`, `revenue`) have had at least one real assessment check or Vault proof completed, rather than passing solely from onboarding baseline estimates.

#### Scenario: Newly onboarded member before running checks
- **WHEN** a member finishes onboarding (receiving baseline `1–100` scores in all six areas) without running any area checks
- **THEN** the Career Checkup milestone remains incomplete

#### Scenario: Completing all six area checks
- **WHEN** a member has completed at least one real check in each of the six areas across Dashboard or `/career`
- **THEN** the Career Checkup milestone evaluates as complete

### Requirement: 90-Day Goal milestone requires an active saved goal
The 90-Day Goal milestone SHALL evaluate as complete only when the member has at least one saved goal in `diamond_goals` with status `active`.

#### Scenario: Saving an active 90-day goal
- **WHEN** a member saves a 90-day North Star goal with status `active`
- **THEN** the 90-Day Goal milestone evaluates as complete

#### Scenario: No active goal saved
- **WHEN** a member has zero goals or no goal with status `active`
- **THEN** the 90-Day Goal milestone remains incomplete

### Requirement: Achievement Vault milestone requires three quantified results with numbers
The Achievement Vault milestone SHALL evaluate as complete only when at least three saved entries in the unified Achievement Vault contain real numeric proof (numeric digits in metric, impact, or result fields, excluding unreplaced `[ADD NUMBER]` placeholders).

#### Scenario: Evidence score exists without three numbered achievements
- **WHEN** a member has a positive Evidence score from onboarding or an engine run, or has saved entries lacking real numbers (or containing `[ADD NUMBER]` placeholders)
- **THEN** the Achievement Vault milestone remains incomplete

#### Scenario: Three quantified results saved and maintained live
- **WHEN** a member has at least three saved entries with real numeric metrics/results in the unified Achievement Vault
- **THEN** the Achievement Vault milestone evaluates as complete, and reverts to incomplete if deletions drop the count below three

### Requirement: Live 3-milestone checklist visible on Command Center
The Command Center SHALL display the three foundation milestones (`Career Checkup`, `90-Day Goal`, `Achievement Vault`) with live server-computed completion states, contextual CTAs, and zero XP or Coin payout promises.

#### Scenario: Viewing Command Center milestones
- **WHEN** an active member views the Command Center
- **THEN** all three milestones show accurate live completion status driven by their current real checks, active goal, and quantified proof count
