# drop-queue-system

Phoenix-based waiting room for Supreme/Palace-style live drops. Users join a queue before the drop goes live, receive a server-assigned position, and are served FIFO when inventory opens. Includes rate limiting to prevent bot-driven claim spam.

**Capability**: `drop-queue-system`
**Service**: Phoenix (Elixir)

---

## ADDED Requirements

### Requirement: Drop Queue GenServer

The system SHALL manage a `DropQueue` GenServer per scheduled live drop. The GenServer SHALL track a queue of users waiting for the drop, assign monotonically increasing positions based on join order, and provide real-time queue state to connected clients.

#### Scenario: User joins the queue

- **WHEN** an authenticated user sends a `queue:join` event on the auction channel for a `scheduled` live drop
- **THEN** the system SHALL add the user to the queue with the next available position number and a server-assigned timestamp
- **AND** SHALL broadcast `queue:joined` to the user with their position and total queue size
- **AND** SHALL broadcast `queue:updated` to all queue participants with the new total queue size

#### Scenario: User already in queue

- **WHEN** an authenticated user sends a `queue:join` event but is already in the queue
- **THEN** the system SHALL reply with their existing position and total queue size without modifying the queue

#### Scenario: Queue state on channel join

- **WHEN** a user joins the auction channel for a scheduled live drop
- **THEN** the channel join reply SHALL include `queue_position` (null if not in queue) and `queue_size` (total users waiting)

#### Scenario: Drop goes live

- **WHEN** a scheduled live drop transitions from `scheduled` to `active`
- **THEN** the system SHALL freeze the queue (no new joins accepted) and broadcast `drop:live` to all queued users with the message "Drop is live! Claim now."

### Requirement: Rate Limiting

The system SHALL enforce rate limiting on `claim` and `purchase` channel events. Each user SHALL be limited to one claim or purchase attempt per second per auction. Rate limiting SHALL be enforced server-side using an ETS-backed token bucket.

#### Scenario: Claim within rate limit

- **WHEN** an authenticated user sends a `claim` event and has not sent a claim in the last 1 second
- **THEN** the system SHALL process the claim normally through the auction engine

#### Scenario: Claim exceeds rate limit

- **WHEN** an authenticated user sends a `claim` event within 1 second of their previous claim on the same auction
- **THEN** the system SHALL reject the claim with error "Too many requests. Please wait." without forwarding to the auction engine

#### Scenario: Rate limit resets after window

- **WHEN** more than 1 second has elapsed since a user's last claim or purchase on an auction
- **THEN** the next claim or purchase SHALL be processed normally
