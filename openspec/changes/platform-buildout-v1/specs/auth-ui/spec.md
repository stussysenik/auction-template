## ADDED Requirements

### Requirement: Login page with magic link
The system SHALL provide a login page at `/login` with an email input field. Submitting the form MUST call `POST /auth/login` with the email address to trigger a magic link email.

#### Scenario: User visits login page
- **WHEN** an unauthenticated user navigates to `/login`
- **THEN** the system displays an email input field and a "Send Magic Link" button

#### Scenario: User submits email
- **WHEN** the user enters a valid email and submits
- **THEN** the system calls `POST /auth/login` and transitions to a "Check your email" confirmation state

#### Scenario: Invalid email submitted
- **WHEN** the user submits an invalid email format
- **THEN** the system displays a validation error without calling the API

#### Scenario: Rate limit exceeded
- **WHEN** the API returns a 429 rate limit response
- **THEN** the system displays "Too many attempts. Please wait." with the retry-after duration

### Requirement: Email verification redirect
The system SHALL handle the magic link verification redirect at `/auth/verify`. The existing Rails endpoint sets a session cookie on successful verification.

#### Scenario: Valid magic link clicked
- **WHEN** the user clicks a valid magic link and arrives at `/auth/verify?token=...`
- **THEN** the system verifies the token, sets the session cookie, and redirects to the originally requested page or `/`

#### Scenario: Expired or invalid token
- **WHEN** the user arrives at `/auth/verify` with an expired or invalid token
- **THEN** the system displays an error message with a link to request a new magic link

### Requirement: Post-login redirect
The system SHALL remember the page the user was trying to access before being redirected to login, and redirect back after successful authentication.

#### Scenario: User redirected from protected page
- **WHEN** an unauthenticated user tries to access `/dashboard` and is redirected to `/login`
- **THEN** after successful login the system redirects to `/dashboard`

### Requirement: Logout flow
The system SHALL provide a logout action that calls `DELETE /auth/logout` and clears the session.

#### Scenario: User logs out
- **WHEN** an authenticated user clicks "Log out"
- **THEN** the system calls `DELETE /auth/logout`, clears local state, and redirects to `/`

### Requirement: DEV mode bypass preserved
The system SHALL maintain the existing DEV_USER bypass in development mode. When `import.meta.env.DEV` is true and the backend is unreachable, the system MUST inject the hardcoded admin user.

#### Scenario: Dev mode without backend
- **WHEN** the app runs in dev mode and Rails is unreachable
- **THEN** the system automatically authenticates as the DEV_USER admin with artist profile
