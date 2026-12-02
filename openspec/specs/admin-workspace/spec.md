# admin-workspace Specification

## Purpose

Provides an extensible sidebar-driven administrative workspace for managing member access, bulk onboarding, coaching telemetry, roles, and existing operational tools while supporting future content modules.

## Requirements

### Requirement: Modular sidebar navigation built for future expansion
The administrative console SHALL replace flat top-level tabs with a sidebar navigation shell supporting `Memberships`, `Overview`, `Missions`, `AI Usage`, and reserved module slots for future `Courses & Lessons` and `Live Classes` management.

#### Scenario: Administrator navigates admin console modules
- **WHEN** an administrator visits the admin area
- **THEN** the workspace renders a persistent module sidebar with active routes for current operational areas and designated expansion slots for upcoming Courses & Lessons and Live Classes management

### Requirement: Unified member management console merges allowlist and member telemetry
The `Memberships` section MUST merge allowlist management and existing user/coaching telemetry into one view displaying `Active`, `Paused`, and `Expired` summary counts, searchable by member name or email address.

#### Scenario: Viewing membership summary counts and filtering
- **WHEN** an administrator opens `Memberships`
- **THEN** the screen displays live counts for Active, Paused, and Expired members alongside a filterable table showing each member's email, name (if onboarded), effective status, end date, note, and admin status

#### Scenario: Searching by name or email
- **WHEN** an administrator enters a partial name or email in the search box
- **THEN** the member list filters across both email addresses and display names without requiring exact case match

### Requirement: One-click status control, renewal dates, single add, and batch import actions
From the `Memberships` console, authorized staff SHALL be able to pause or reactivate a member in one click, set end dates using presets (`90 days`, `6 months`, `1 year`) or custom dates, add an individual member via modal dialog, import batches via spreadsheet or pasted text, and inspect member coaching telemetry or grant staff admin roles.

#### Scenario: Opening a member detail and role view
- **WHEN** an administrator selects a signed-in member row
- **THEN** they can inspect the member's coaching progress metrics and XP/coins or grant/revoke staff administrator privileges without tier selectors (`L1`, `L2`, `L3`)

### Requirement: Existing Overview, Missions, and AI Usage views remain operational
The system SHALL preserve `Overview`, `Missions`, and `AI Usage` sections inside the restructured admin sidebar while omitting removed tier columns from overview tables.

#### Scenario: Viewing Admin Overview after tier removal
- **WHEN** an administrator visits `Overview` inside the admin console
- **THEN** KPI cards and the top operator leaderboard load normally without displaying `Tier` (`L1`/`L2`/`L3`) columns

### Requirement: Non-administrators cannot access the admin workspace or actions
All admin workspace screens and server endpoints MUST verify administrator privileges and deny access to standard members.

#### Scenario: Standard member visits admin URL or calls admin endpoint
- **WHEN** a signed-in member without the administrator role navigates to an admin route or submits an admin request
- **THEN** the UI shows restricted access and server endpoints reject the request
