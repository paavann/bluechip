# access-enforcement Specification

## Purpose

Enforces real-time membership access control on every authenticated request, database read/write, and route interaction so paused or expired members lose access immediately.

## Requirements

### Requirement: Server and API endpoints enforce active membership on every request
Every authenticated server action and HTTP API route SHALL validate that the caller's allowlist membership is currently `active` and not past its end date before executing any business logic or returning user data.

#### Scenario: Active member interacts with protected actions
- **WHEN** an active member whose end date is unset or in the future invokes any protected server action or AI endpoint
- **THEN** the request succeeds normally

#### Scenario: Paused member performs a server action or API call
- **WHEN** a previously signed-in member whose allowlist status has been changed to `paused` triggers any server action or API call
- **THEN** the endpoint rejects the request with a structured `MEMBERSHIP_PAUSED` authorization error and returns no protected data

#### Scenario: Expired member performs a server action or API call
- **WHEN** a previously signed-in member whose allowlist status is `expired` or whose end date has passed triggers any server action or API call
- **THEN** the endpoint rejects the request with a structured `MEMBERSHIP_EXPIRED` authorization error and returns no protected data

### Requirement: Database row-level security blocks paused or expired sessions
Direct database queries executed by authenticated client sessions MUST enforce active allowlist membership in row-level security policies so paused or expired users cannot read or mutate records directly.

#### Scenario: Paused user sends direct database read
- **WHEN** an existing JWT belonging to a paused or expired member is sent directly to database table queries
- **THEN** row-level security denies access to member-owned records

### Requirement: Authentication session is locked on pause or expiry
When an administrator pauses or expires a member who already holds an authentication record, the authentication provider SHALL immediately invalidate new token refreshes and sign-ins until the member is reactivated.

#### Scenario: Member paused while holding refresh token
- **WHEN** a paused member attempts to refresh their session or request a new OTP
- **THEN** the authentication provider rejects the refresh/OTP until an administrator reactivates the member

### Requirement: Client terminates session and displays reason-specific lockout notice
Upon receiving a paused or expired status on any route navigation or user-triggered request, the client SHALL immediately clear the local authenticated session and redirect to the sign-in page with a status-specific notice.

#### Scenario: Next click after administrator pauses member
- **WHEN** a signed-in member clicks any navigation link or interactive action after being paused
- **THEN** the client clears their local session, redirects them to the sign-in screen, and displays a message stating that their membership is on pause and to contact administration

#### Scenario: Next click after membership end date expires
- **WHEN** a signed-in member clicks any navigation link or interactive action after their access end date has passed
- **THEN** the client clears their local session, redirects them to the sign-in screen, and displays a message stating that their membership has expired and needs renewal

### Requirement: Administrators are protected against self-lockout
The system MUST prevent signed-in administrators from pausing or revoking their own active access or locking themselves out via membership expiration checks.

#### Scenario: Administrator attempts to pause or revoke own access
- **WHEN** a signed-in administrator attempts to pause their own allowlist entry or revoke their own admin role
- **THEN** the system rejects the self-lockout action with a clear error message
