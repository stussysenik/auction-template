# auth-system (delta)

Modifications to the authentication system for Phoenix channel authentication via shared Rails session cookie.

**Capability**: `auth-system`
**Service**: Phoenix (Elixir) + Ruby on Rails

---

## MODIFIED Requirements

### Requirement: Session Management

#### Scenario: Phoenix WebSocket connection verifies Rails cookie

- **WHEN** a client connects to a Phoenix WebSocket endpoint carrying a Rails-issued signed session cookie
- **THEN** Phoenix SHALL read the `session` cookie from the WebSocket upgrade request
- **AND** verify the cookie's HMAC-SHA256 signature using the shared `AUTH_SECRET` environment variable
- **AND** extract `user_id` and `role` from the verified cookie payload
- **AND** assign the authenticated identity to the socket connection
- **AND** reject the connection if the cookie signature is invalid or the session has expired

#### Scenario: Unauthorized WebSocket connection rejected

- **WHEN** a client attempts to connect to a Phoenix WebSocket endpoint without a valid session cookie
- **THEN** Phoenix SHALL reject the WebSocket connection with an error
- **AND** the client SHALL receive a `403 Forbidden` or connection close
- **AND** Phoenix SHALL log the rejected connection attempt for security monitoring

### Requirement: Role-based Access

#### Scenario: Channel-level authorization for artist actions

- **WHEN** a user with the `artist` role sends a `close` command on an auction WebSocket channel
- **THEN** the channel handler SHALL verify that the authenticated `user_id` matches the auction's `artist_id`
- **AND** if the user is not the owning artist and does not have the `admin` role, the command SHALL be rejected with error code `FORBIDDEN`
- **AND** if the user is the owning artist or has the `admin` role, the close command SHALL proceed