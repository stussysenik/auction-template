# auction-engine (delta)

Modifications and additions to the real-time auction engine for cross-service communication, crash recovery verification, and health monitoring.

**Capability**: `auction-engine`
**Service**: Phoenix (Elixir)

---

## ADDED Requirements

### Requirement: Redis Event Publishing

The auction engine SHALL publish structured JSON events to a Redis pub/sub channel (`auction:events`) on every significant state change. Events MUST be published synchronously within the GenServer process to guarantee ordering. If Redis is unavailable, the event SHALL be logged as a warning and the auction engine MUST continue operating normally — Redis publishing is a best-effort notification, not a transactional dependency.

#### Scenario: Auction state transition publishes event

- **WHEN** an auction transitions from one state to another (e.g., `active` to `closing`)
- **THEN** the engine SHALL publish a JSON message to Redis channel `auction:events` with structure `{ "type": "auction:state_changed", "auction_id": <int>, "from": "<state>", "to": "<state>", "timestamp": "<ISO8601>" }`
- **AND** the message SHALL be published before the GenServer replies to the caller

#### Scenario: Bid confirmed publishes event

- **WHEN** a valid bid is accepted and persisted
- **THEN** the engine SHALL publish `{ "type": "bid:confirmed", "auction_id": <int>, "user_id": <int>, "amount_cents": <int>, "timestamp": "<ISO8601>" }`

#### Scenario: Auction ended publishes winner event

- **WHEN** a timed auction closes with at least one bid, or an open bidding auction is closed by the artist with at least one bid
- **THEN** the engine SHALL publish `{ "type": "auction:ended", "auction_id": <int>, "winner_id": <int>, "final_price_cents": <int>, "bid_count": <int>, "timestamp": "<ISO8601>" }`
- **AND** if no bids were placed, the event SHALL include `winner_id: null` and `final_price_cents: 0`

#### Scenario: Redis unavailable does not block auction

- **WHEN** the Redis connection is down or returns an error during event publishing
- **THEN** the engine SHALL log a warning with the event payload and the Redis error
- **AND** the auction engine SHALL continue processing bids and state transitions normally
- **AND** no bid or state transition SHALL be rejected due to a Redis publishing failure

---

### Requirement: Health Check Endpoint

The Phoenix service SHALL expose a `GET /api/health` endpoint that returns the operational status of the service and its dependencies (PostgreSQL and Redis). The endpoint MUST NOT require authentication.

#### Scenario: All services healthy

- **WHEN** a `GET /api/health` request is made and both PostgreSQL and Redis connections are operational
- **THEN** the endpoint SHALL return HTTP 200 with JSON `{ "status": "ok", "service": "phoenix", "db": "connected", "redis": "connected" }`

#### Scenario: Database unreachable

- **WHEN** a `GET /api/health` request is made and the PostgreSQL connection fails
- **THEN** the endpoint SHALL return HTTP 503 with JSON `{ "status": "degraded", "service": "phoenix", "db": "unreachable", "redis": "<current_redis_status>" }`

#### Scenario: Redis unreachable

- **WHEN** a `GET /api/health` request is made and the Redis connection fails
- **THEN** the endpoint SHALL return HTTP 503 with JSON `{ "status": "degraded", "service": "phoenix", "db": "<current_db_status>", "redis": "unreachable" }`

---

### Requirement: Channel State Sync on Reconnect

When a client joins an auction WebSocket channel, the join reply SHALL include the last 10 bids and the full current auction state. This enables clients that reconnect after a disconnection to render the correct state without a separate REST API call.

#### Scenario: Join reply includes recent bids

- **WHEN** a client joins an auction channel for an active auction that has received 15 bids
- **THEN** the join reply SHALL include a `recent_bids` array containing the 10 most recent bids ordered by timestamp descending
- **AND** each bid entry SHALL include `user_id`, `amount_cents`, and `timestamp`

#### Scenario: Join reply includes full state for reconnecting client

- **WHEN** a client disconnects and reconnects to the same auction channel
- **THEN** the join reply SHALL include the same state as a fresh join: `status`, `current_price_cents`, `ends_at`, `inventory_count`, `highest_bidder_id`, `bid_count`, and `recent_bids`
- **AND** the client SHALL be able to render the correct UI state from the join reply alone

## MODIFIED Requirements

### Requirement: Bid Validation

#### Scenario: Concurrent bids at the same amount

- **WHEN** two authenticated buyers submit bids with the same amount concurrently on the same auction
- **THEN** the GenServer SHALL process them serially (BEAM message passing guarantees this), accept the first received bid, and reject the second with `BID_TOO_LOW` since the current price has been updated by the first bid
- **AND** no bid SHALL be lost or double-counted