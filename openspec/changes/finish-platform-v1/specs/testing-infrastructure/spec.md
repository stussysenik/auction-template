# testing-infrastructure (delta)

Modifications to the testing infrastructure for cross-service integration testing.

**Capability**: `testing-infrastructure`
**Service**: Cross-cutting (all services)

---

## ADDED Requirements

### Requirement: Cross-Service Integration Tests

The system SHALL include integration tests that verify communication between Phoenix and Rails via Redis pub/sub.

#### Scenario: Phoenix publishes auction event to Redis

- **WHEN** the Phoenix integration test creates an auction, starts it, and lets it close with a winning bid
- **THEN** a Redis subscriber listening on `auction:events` SHALL receive an `auction:ended` event
- **AND** the event payload SHALL contain the correct `auction_id`, `winner_id`, and `final_price_cents`

#### Scenario: Rails receives auction event and creates payment

- **WHEN** the Rails integration test publishes a fabricated `auction:ended` event to Redis
- **THEN** the Rails `AuctionEventSubscriber` SHALL receive and process the event
- **AND** a new `payments` record SHALL be created with status `authorized`
- **AND** the payment SHALL be associated with the correct user and artwork

---

### Requirement: GenServer Recovery Tests

The system SHALL include Phoenix ExUnit tests that verify GenServer crash recovery preserves all bids and auction state.

#### Scenario: GenServer recovers after crash with all bids preserved

- **WHEN** a test creates an auction, places 5 bids, kills the GenServer process, and waits for the supervisor to restart it
- **THEN** the restarted GenServer SHALL rehydrate from the database
- **AND** all 5 bids SHALL be present in the rehydrated state
- **AND** `current_price_cents` SHALL match the last bid amount
- **AND** `highest_bidder_id` SHALL match the last bidder
- **AND** a new bid SHALL be accepted successfully after recovery

#### Scenario: Anti-snipe state survives recovery

- **WHEN** a timed auction has been extended by anti-snipe and the GenServer crashes
- **THEN** the restarted GenServer SHALL rehydrate with the extended `ends_at` timestamp
- **AND** the countdown timer SHALL resume from the correct remaining time