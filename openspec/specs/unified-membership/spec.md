# unified-membership Specification

## Purpose

Removes public pricing plans and multi-tier membership nomenclature so all enrolled operators share a single BlueChip Member identity across the application.

## Requirements

### Requirement: Pricing route is removed
The system SHALL remove the pricing page (`Challenger`, `Champion`, and `Legend` plans with prices and `Activate` actions) and ensure no active navigation controls link to it.

#### Scenario: Navigating to the legacy pricing route
- **WHEN** a signed-in user requests the legacy pricing URL
- **THEN** the pricing plans page is no longer served and resolves as not found

### Requirement: Legacy membership tier labels are replaced with BlueChip Member
Across sidebar navigation, command center, profile, courses, community, events, and admin screens, the system SHALL display `BlueChip Member` instead of `Diamond Member`, `💎 Diamond`, or `L1`/`L2`/`L3` plan tier labels.

#### Scenario: Viewing member identity across primary screens
- **WHEN** an enrolled member views the navigation sidebar, command center header, membership badge, leaderboard rows, course cards, community cards, or profile page
- **THEN** membership labels read `BlueChip Member` (or `BlueChip`) with no `Challenger`, `Champion`, `Legend`, `Diamond Member`, or `L1`/`L2`/`L3` tier pills shown

### Requirement: Tier selection and per-tier course gating are retired
Administrative APIs and course displays SHALL treat all enrolled members equally without `L1`, `L2`, or `L3` tier assignments or tier upgrade controls.

#### Scenario: Viewing courses and member administration
- **WHEN** an active member browses courses or an administrator edits member attributes
- **THEN** all courses are available under unified `BlueChip Member` membership and no `L1`/`L2`/`L3` tier selector or modification control exists

### Requirement: XP progression roadmap and standalone career workspace remain distinct
Unifying subscription tier labels to `BlueChip Member` MUST leave XP progression levels on the Journey roadmap intact, while transitioning `/career` from a standalone access-code workspace into an authenticated `BlueChip Member` diagnostic workspace using `BlueChip Member` identity instead of `Diamond` tier or access-code prompts.

#### Scenario: Visiting Journey roadmap or standalone career workspace
- **WHEN** an active member opens the Career Journey roadmap or the `/career` diagnostic workspace
- **THEN** XP progression milestones on `/journey` remain intact and `/career` loads directly under `BlueChip Member` authentication without `Diamond` access-code prompts
