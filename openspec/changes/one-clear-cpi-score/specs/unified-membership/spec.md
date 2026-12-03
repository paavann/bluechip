# Spec Delta

## MODIFIED Requirements

### Requirement: XP progression roadmap and standalone career workspace remain distinct
Unifying subscription tier labels to `BlueChip Member` MUST leave XP progression levels on the Journey roadmap intact, while transitioning `/career` from a standalone access-code workspace into an authenticated `BlueChip Member` diagnostic workspace using `BlueChip Member` identity instead of `Diamond` tier or access-code prompts.

#### Scenario: Visiting Journey roadmap or standalone career workspace
- **WHEN** an active member opens the Career Journey roadmap or the `/career` diagnostic workspace
- **THEN** XP progression milestones on `/journey` remain intact and `/career` loads directly under `BlueChip Member` authentication without `Diamond` access-code prompts
