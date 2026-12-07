# Spec Delta

## Purpose

Manages opt-in persistent member resume attachments on Profile with private per-user file storage, structured career summary extraction, lifecycle controls (download, replace, delete), and automatic reuse across CareerOS features.

## ADDED Requirements

### Requirement: Opt-in persistent resume attachment on Profile
Members SHALL be able to upload a text-selectable PDF resume (up to 10 MB) on Profile—or via inline prompts in Moonlight and Resume Studio—so the resume file, normalized text, and filename persist as part of their Profile rather than being discarded after one session.

#### Scenario: Attaching a valid text-selectable PDF resume on Profile
- **WHEN** an active member uploads a valid text-selectable PDF resume up to 10 MB on `/profile`
- **THEN** the system stores the PDF privately, saves the extracted text and metadata under the member's profile record, and displays the attached resume card

#### Scenario: Rejecting invalid, encrypted, oversized, or image-only PDFs
- **WHEN** a member selects a non-PDF file, file larger than 10 MB, password-protected PDF, or scanned image-only PDF with insufficient readable text
- **THEN** the system rejects the upload with an actionable error message and leaves any existing saved Profile Resume unchanged

### Requirement: Structured career summary extraction on resume save
When a member attaches or replaces their Profile Resume, the system SHALL extract and persist a structured career summary (roles, domains, skills, tools, and quantified highlights) alongside the normalized resume text for display on Profile and downstream personalization.

#### Scenario: Viewing extracted career summary on Profile
- **WHEN** a member attaches a valid resume on `/profile`
- **THEN** the Profile resume card displays the parsed roles, key skills, and highlights alongside the file name, page count, and upload timestamp

#### Scenario: Replacing an existing resume refreshes the summary
- **WHEN** a member uploads a replacement PDF resume over an existing saved resume
- **THEN** the stored resume text and structured summary update to reflect the new document

### Requirement: Member lifecycle controls for saved resume
A member with an attached Profile Resume SHALL be able to download the stored PDF via a private authorized link, replace it with a new PDF, or permanently delete it from their Profile.

#### Scenario: Downloading the saved resume PDF
- **WHEN** an active member clicks download on their Profile Resume card
- **THEN** the system generates a short-lived authorized download link for their stored PDF without exposing a public URL

#### Scenario: Deleting the saved resume purges stored file and records
- **WHEN** an active member confirms deleting their Profile Resume
- **THEN** the system removes both the stored PDF file and the saved resume text/summary record and restores Profile to the unattached state

### Requirement: App-wide reuse and Resume Studio alignment
Downstream CareerOS features—including Moonlight, Resume Studio, and AI Copilots—SHALL automatically access the member's saved Profile Resume without requiring re-upload, and Resume Studio MUST replace its strict zero-storage-everywhere banner with accurate opt-in persistence wording while preserving ad-hoc PDF checks.

#### Scenario: Loading saved Profile Resume inside Resume Studio
- **WHEN** an active member with a saved Profile Resume opens `/resume-studio` and selects `"Use my Profile Resume"`
- **THEN** Resume Studio runs analysis against the saved resume without forcing a manual file drop, subject to the existing daily check limit and Coin unlock rules

#### Scenario: Running an ad-hoc check does not overwrite Profile Resume
- **WHEN** a member drags a different PDF into `/resume-studio` for a one-off check
- **THEN** Resume Studio analyzes that uploaded PDF for the session without overwriting their saved Profile Resume unless they explicitly choose to save it to Profile

#### Scenario: AI Copilots receive saved Profile Resume context
- **WHEN** an active member chats with a Career Copilot while holding a saved Profile Resume
- **THEN** the assistant has grounded access to the member's saved resume highlights and experience without the member pasting it manually

### Requirement: Private per-user isolation and active membership enforcement
All stored resume PDFs, extracted text, and structured summaries MUST enforce private ownership and active allowlist membership so paused, expired, or unauthorized users cannot read, download, upload, or delete resume data.

#### Scenario: Paused or expired member attempts resume access
- **WHEN** a member whose allowlist status is paused or expired attempts to load, upload, download, or delete a Profile Resume
- **THEN** the system denies the request with a membership lockout error

#### Scenario: Cross-user access to stored resume is blocked
- **WHEN** an authenticated member attempts to read or download another member's stored resume record or storage object
- **THEN** access controls deny the request
