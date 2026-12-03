# cpi-scoring Specification

## Purpose

Defines a single plain-average Career Power Index (CPI) computed from six 1-to-100 area scores without multipliers or bonuses, alongside resilient AI score extraction and consistent display across every surface.

## Requirements

### Requirement: Plain-average CPI calculation across six 1-to-100 areas
The system SHALL represent each of the six career areas (`clarity`, `authority`, `reach`, `evidence`, `energy`, `revenue`) on a `1` to `100` integer scale once scored, and SHALL calculate `cpi_score` everywhere as the rounded arithmetic mean of all six area scores (`Math.round(sum / 6)`) without multipliers or partial-pillar averaging.

#### Scenario: Calculating CPI from six area scores
- **WHEN** a member holds area scores of `80`, `70`, `90`, `60`, `85`, and `75`
- **THEN** the system persists and displays a CPI of `77` (`Math.round(460 / 6)`)

#### Scenario: Computing CPI when only a subset of areas has been freshly assessed
- **WHEN** a member has completed an assessment in one area after onboarding while the remaining five areas hold their baseline scores
- **THEN** CPI is recalculated as the rounded sum of all six area scores divided by `6`, never divided by only the count of assessed areas

### Requirement: Onboarding baseline uses 1-to-100 area scale without multiplier
When a member completes onboarding, the system MUST compute each of the six starting area scores directly on the `1` to `100` scale, persist those six values, and set initial `cpi_score` to their plain rounded average without applying a `* 4` multiplier.

#### Scenario: Completing onboarding calibrates 1-to-100 baseline scores
- **WHEN** a member submits the onboarding questionnaire
- **THEN** each of the six persisted area scores lies between `1` and `100`, and `cpi_score` equals `Math.round(sum / 6)`

#### Scenario: First engine check after onboarding compares on the same 1-to-100 scale
- **WHEN** a member finishes onboarding and completes their first area check scoring `80`
- **THEN** the updated `80` replaces that area's `1–100` baseline score and the other five `1–100` baseline scores remain on the same scale without dragging CPI downward

### Requirement: Course completions do not inflate CPI
The system MUST NOT add bonus points to `cpi_score` when a member finishes a course, and course completion feedback MUST NOT claim a CPI boost.

#### Scenario: Completing all modules of a course
- **WHEN** an active member marks the final module of a course complete for the first time
- **THEN** course completion timestamp is saved, `cpi_score` remains unchanged, and the confirmation notice omits any CPI boost claim

### Requirement: Consistent CPI and area score displays across Dashboard, Profile, Tools, and Admin
The system SHALL display the member's persisted `1–100` area scores and plain-average `cpi_score` consistently across the Command Center, Sidebar, Profile charts (`100`-point scale), `/tools` ecosystem routes, and Admin member views, with no hardcoded mock scores or `/ 25` scaling.

#### Scenario: Viewing Profile breakdown and radar chart
- **WHEN** a member with area scores between `1` and `100` views Profile
- **THEN** progress bars and radar polygon vertices scale proportionally against `100` (not `25`) and display the unified `cpi_score`

#### Scenario: Viewing `/tools` and `/tools/$slug`
- **WHEN** an active member opens `/tools` or a `/tools/$slug` detail page
- **THEN** each engine displays the member's live persisted score for that area instead of hardcoded mock scores, and the detail action launches or routes to that engine

#### Scenario: Viewing member CPI in Admin
- **WHEN** an administrator inspects a member row in the Memberships table and opens the member detail drawer
- **THEN** both views show the same plain-average CPI derived from the six `1–100` area scores

### Requirement: Multi-strategy score extraction from AI engine responses
When parsing a `1–100` score from an AI engine reply, the system SHALL inspect title/heading lines, labelled fields, bold numbers, and the closing summary in prioritized order, extracting the numerator of `X/100` or `X out of 100` patterns while ignoring `X/25` or `X/10` sub-scores and unrelated trailing numbers.

#### Scenario: Score formatted as a fraction out of 100
- **WHEN** the AI reply ends with `## YOUR CLARITY SCORE` followed by `**78/100**`
- **THEN** the parser extracts `78`, not `100`

#### Scenario: Trailing numbers appear after the overall score
- **WHEN** the AI reply includes `Overall Reach Score: 64` followed by a closing tip mentioning `"Focus on 3 actions over the next 7 days"`
- **THEN** the parser extracts `64`, ignoring `3` and `7`

#### Scenario: Sub-scores precede or appear inside the reply
- **WHEN** an Authority, Reach, Energy, or Revenue reply contains `20/25`, `8/10`, or INR compensation figures before a labelled overall score or closing summary score of `82`
- **THEN** the parser extracts `82` without mistaking sub-scores or leverage ratings for the area score

#### Scenario: AI reply contains no valid 1-to-100 overall score
- **WHEN** an AI reply omits a parseable `1–100` overall score
- **THEN** the analysis text is still returned without saving an invalid score or overwriting the member's existing area score

### Requirement: Legacy 0-to-25 area scores and boosted CPI values are normalized on migration
During database migration, the system SHALL normalize legacy `0–25` onboarding area scores to the `1–100` scale and recompute `cpi_score` for existing profiles as the plain rounded average of the six area scores.

#### Scenario: Migrating an existing member with 0-to-25 onboarding scores
- **WHEN** an existing member completed onboarding under the `0–25` baseline scale and has not yet replaced those areas with `1–100` checks
- **THEN** the migration scales those legacy area scores into `1–100` and sets `cpi_score` to `Math.round(sum / 6)`
