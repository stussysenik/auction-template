# Auth System

Magic link authentication for the auction platform. Covers the full authentication lifecycle: magic link generation, verification, cross-service session management between Rails and Phoenix, and role-based access control. Passwordless authentication reduces friction for buyers while maintaining security guarantees.

## ADDED Requirements

### Requirement: Magic Link Generation

System SHALL generate a time-limited signed magic link and send it via email when a user requests login. The magic link token MUST expire after 15 minutes and MUST be cryptographically signed using HMAC-SHA256.

#### Scenario: User requests login

- **WHEN** a user enters their email address on the login page and submits the form
- **THEN** the system SHALL generate a unique, cryptographically random token
- **AND** sign the token using HMAC-SHA256 with the application secret key
- **AND** store the token hash in the database with the user's email and an expiry timestamp of 15 minutes from generation
- **AND** display a confirmation message instructing the user to check their email.

#### Scenario: Link sent to email

- **WHEN** a magic link token has been generated
- **THEN** the system SHALL send an email to the provided address containing the magic link URL
- **AND** the email MUST be sent within 30 seconds of the request
- **AND** the magic link URL MUST include the signed token as a query parameter
- **AND** the email MUST clearly state that the link expires in 15 minutes.

#### Scenario: Expired link rejected

- **WHEN** a user clicks a magic link whose token was generated more than 15 minutes ago
- **THEN** the system SHALL reject the authentication attempt
- **AND** display an error message stating the link has expired
- **AND** provide a prompt to request a new magic link.

---

### Requirement: Magic Link Verification

System SHALL verify the signed token from the magic link and create an authenticated session upon successful verification. Each token MUST be single-use to prevent replay attacks.

#### Scenario: Valid link creates session

- **WHEN** a user clicks a magic link with a valid, unexpired, unused token
- **THEN** the system SHALL verify the HMAC signature against the application secret
- **AND** confirm the token has not expired (within 15-minute window)
- **AND** confirm the token has not been previously used
- **AND** mark the token as used in the database
- **AND** create an authenticated session for the associated user
- **AND** redirect the user to the appropriate dashboard based on their role.

#### Scenario: Expired link shows error

- **WHEN** a user clicks a magic link whose token has passed the 15-minute expiry window
- **THEN** the system SHALL reject the token during verification
- **AND** display a clear error message: "This login link has expired. Please request a new one."
- **AND** provide a direct link to the login page to request a fresh magic link.

#### Scenario: Already-used link rejected

- **WHEN** a user clicks a magic link whose token has already been consumed by a previous verification
- **THEN** the system SHALL reject the token
- **AND** display an error message: "This login link has already been used."
- **AND** provide a direct link to the login page to request a fresh magic link
- **AND** the system MUST log the reuse attempt for security monitoring.

---

### Requirement: Session Management

System SHALL manage sessions via a Rails-issued signed cookie that is verifiable by the Phoenix real-time engine via a shared HMAC secret. This enables seamless cross-service authentication without duplicating session stores.

#### Scenario: Rails sets session

- **WHEN** a user is successfully authenticated via magic link verification
- **THEN** Rails SHALL issue a signed session cookie containing the user ID, role, and expiration timestamp
- **AND** the cookie MUST be signed using the shared HMAC secret
- **AND** the cookie MUST have the `HttpOnly`, `Secure`, and `SameSite=Strict` flags set
- **AND** the session MUST expire after 30 days from issuance.

#### Scenario: Phoenix reads session

- **WHEN** a user connects to a Phoenix WebSocket channel (e.g., auction room, live bidding)
- **THEN** Phoenix SHALL read the session cookie from the connection request
- **AND** verify the cookie signature using the shared HMAC secret
- **AND** extract the user ID and role from the verified cookie payload
- **AND** assign the authenticated identity to the socket connection
- **AND** reject the connection if the cookie signature is invalid or the session has expired.

#### Scenario: Session expires after 30 days

- **WHEN** a session cookie has been active for more than 30 days since issuance
- **THEN** the system SHALL treat the session as expired on the next request
- **AND** Rails SHALL clear the expired cookie and redirect the user to the login page
- **AND** Phoenix SHALL reject WebSocket connections presenting the expired session
- **AND** the user MUST re-authenticate via a new magic link.

---

### Requirement: Role-based Access

System SHALL enforce three roles with distinct permission boundaries: `buyer`, `artist`, and `admin`. Role assignment MUST be stored on the user record and included in the signed session cookie.

#### Scenario: Buyer cannot access admin

- **WHEN** a user with the `buyer` role attempts to access an admin-only route (e.g., `/admin/*`)
- **THEN** the system SHALL deny access with HTTP 403 Forbidden
- **AND** display a "You do not have permission to access this page" message
- **AND** log the unauthorized access attempt with user ID and requested route.

#### Scenario: Artist can manage own listings

- **WHEN** a user with the `artist` role accesses the artist dashboard
- **THEN** the system SHALL permit access to create, read, update, and delete their own artwork listings
- **AND** the system SHALL permit access to view their own sales history and payout records
- **AND** the system MUST NOT permit access to other artists' listings or admin functions
- **AND** the system MUST NOT permit modifying auction parameters after bidding has started.

#### Scenario: Admin has full access

- **WHEN** a user with the `admin` role accesses any route in the system
- **THEN** the system SHALL permit full access to all admin, artist, and buyer functions
- **AND** the admin MUST be able to manage all users, listings, auctions, and payments
- **AND** the admin MUST be able to modify the platform fee configuration
- **AND** all admin actions MUST be recorded in an audit log with timestamp and admin user ID.
