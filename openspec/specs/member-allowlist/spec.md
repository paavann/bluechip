# member-allowlist Specification

## Purpose

Maintains an authoritative allowlist of privately enrolled members, controlling membership status, expiration dates, email normalization, single and bulk enrollment, and initial administrator provisioning.

## Requirements

### Requirement: Approved member record stores normalized email, status, end date, and note
The system SHALL maintain an approved member list in which each record contains a unique email address, a status of `active`, `paused`, or `expired`, an optional access end date, and an optional administrative note.

#### Scenario: Creating a member record with defaults
- **WHEN** an administrator adds a member email with an optional end date and note
- **THEN** the system stores the record with `active` status, persists the end date and note, and rejects duplicate emails

### Requirement: Email addresses are normalized before storage and lookup
The system MUST trim leading and trailing whitespace and convert all characters to lowercase on every email before storing an allowlist entry or evaluating membership access.

#### Scenario: Mixed-case email with surrounding whitespace
- **WHEN** an administrator submits `"  Alice.Smith@Example.COM  "` or a user signs in with that input
- **THEN** the system normalizes it to `"alice.smith@example.com"` for storage, deduplication, and lookup matching

### Requirement: Effective status enforces expiration timestamps automatically
The system SHALL treat an allowlist entry whose status is `active` and whose configured end date has passed as effectively expired without requiring a background job.

#### Scenario: End date passes for an active member
- **WHEN** the current time exceeds a member's configured end date while stored status is `active`
- **THEN** access checks and member counts classify that member as expired

### Requirement: Single member creation and status/expiry management
Authorized staff SHALL be able to add an individual member via a modal form, toggle a member between paused and active in one action, and assign or update an access end date using quick presets (`90 days`, `6 months`, `1 year`) or a custom date.

#### Scenario: One-click pause and reactivation
- **WHEN** an administrator pauses an active member or reactivates a paused member
- **THEN** the system immediately persists the updated status and refreshes the active, paused, and expired summary counts

#### Scenario: Assigning a preset access duration
- **WHEN** an administrator applies a duration preset (`90 days`, `6 months`, or `1 year`) to a member record
- **THEN** the system sets the access end date accordingly and stores the active status if reactivating an expired member

### Requirement: Bulk member import validates, deduplicates, and previews before confirmation
Authorized staff SHALL be able to upload a spreadsheet file (`.csv`, `.xlsx`, `.xls`) or paste a list of email addresses, preview the number of valid unique emails, duplicates removed, and invalid entries skipped, and enroll all valid new members upon explicit confirmation.

#### Scenario: Uploading or pasting a list containing duplicates and invalid entries
- **WHEN** an administrator uploads a spreadsheet or pastes text containing valid emails, case/whitespace duplicates, and malformed strings
- **THEN** the system normalizes valid emails, removes duplicate and invalid entries, displays a summary count before saving, and enrolls the confirmed members only after clicking confirm

#### Scenario: Preserving existing member records during batch import
- **WHEN** a confirmed batch import includes an email already present in the approved member list
- **THEN** the system preserves that existing record's status, end date, and note rather than silently resetting paused or expired members, and reports existing entries in the preview summary

### Requirement: Initial administrator bootstrap
The system MUST seed `deeparajan890@gmail.com` in the approved member list as `active` with no expiration date and provision administrator privileges for that email so the workspace can be managed immediately after deployment.

#### Scenario: Initial administrator signs in
- **WHEN** `deeparajan890@gmail.com` completes initial verification
- **THEN** the account is active and holds administrator access to manage approved members and grant staff roles
