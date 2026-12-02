# otp-auth Specification

## Purpose

Provides passwordless, email-only 6-digit one-time passcode authentication strictly gated by active membership on the approved allowlist, replacing public registration and passwords.

## Requirements

### Requirement: Removal of open signup and password authentication
The system MUST remove the public registration route and password-based sign-in inputs so all authentication flows use email verification exclusively for approved members.

#### Scenario: Visiting legacy registration path
- **WHEN** an unauthenticated visitor navigates to the legacy sign-up path
- **THEN** the registration form is unavailable and no public account creation is permitted

### Requirement: Pre-dispatch allowlist check before sending OTP
When a visitor submits an email address on the sign-in screen, the system SHALL normalize the email and verify active membership on the allowlist before triggering an authentication email.

#### Scenario: Active member requests a sign-in code
- **WHEN** a user enters an email whose effective allowlist status is `active`
- **THEN** the authentication service dispatches a 6-digit numeric verification code to that email and advances the sign-in form to code entry

#### Scenario: Inactive, expired, or unlisted email requests a sign-in code
- **WHEN** a user enters an email that is absent from the allowlist or whose effective status is `paused` or `expired`
- **THEN** the system displays `"Access is reserved for active BlueChip CareerOS members. Please contact administration to activate your account."` and sends zero emails

### Requirement: Six-digit OTP verification and first-login self-onboarding
Upon entering a valid 6-digit passcode, the system SHALL issue an authenticated session persisted on the device and, for a member's first sign-in, provision their user profile and present self-service onboarding.

#### Scenario: Returning active member verifies OTP
- **WHEN** a returning active member enters the valid 6-digit code sent to their email
- **THEN** the system establishes a persistent device session and navigates to the authenticated command center without requesting a password or code again while the session remains valid

#### Scenario: First-time approved member verifies OTP
- **WHEN** a newly approved member signs in and submits the valid 6-digit code for the first time
- **THEN** the system creates their user account and default member profile, persists their device session, and displays onboarding so they can enter their own profile details

#### Scenario: Invalid or expired passcode submitted
- **WHEN** a user enters an incorrect or expired 6-digit verification code
- **THEN** the system rejects verification with a clear validation error and does not establish a session

### Requirement: Public signup endpoints remain closed outside approved OTP requests
The authentication provider MUST reject direct public account creation attempts from unapproved clients so unauthorized callers cannot bypass the allowlist interface to create accounts or trigger email delivery.

#### Scenario: Direct unapproved signup request to authentication endpoint
- **WHEN** an external client invokes public signup or requests OTP creation for an unapproved email directly against the authentication API
- **THEN** the authentication layer refuses the request without creating a user account or sending an email
