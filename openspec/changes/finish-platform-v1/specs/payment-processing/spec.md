# payment-processing (delta)

Modifications to the payment processing system for Redis pub/sub event consumption and automated payment triggering.

**Capability**: `payment-processing`
**Service**: Ruby on Rails 8

---

## ADDED Requirements

### Requirement: Auction Event Subscription

Rails SHALL subscribe to the Redis pub/sub channel `auction:events` and process incoming auction lifecycle events. The subscription SHALL be maintained in a background thread or process that restarts automatically on failure.

#### Scenario: Rails subscribes on boot

- **WHEN** the Rails application starts
- **THEN** the system SHALL establish a Redis subscription to the `auction:events` channel
- **AND** log a confirmation message with the subscription status

#### Scenario: Subscription reconnects on Redis failure

- **WHEN** the Redis connection is lost and restored
- **THEN** the subscription SHALL automatically reconnect and resume processing events
- **AND** the system SHALL log the reconnection event

---

### Requirement: Automated Payment on Auction End

When Rails receives an `auction:ended` event via Redis pub/sub, the system SHALL automatically create a Stripe PaymentIntent for the winning bidder.

#### Scenario: Payment intent created on auction ended event

- **WHEN** Rails receives a Redis message `{ "type": "auction:ended", "auction_id": 42, "winner_id": 7, "final_price_cents": 15000 }`
- **THEN** the system SHALL create a Stripe PaymentIntent for `final_price_cents` in the auction's currency
- **AND** set `capture_method: manual` (escrow hold)
- **AND** create a `payments` record with status `authorized`
- **AND** associate the payment with the winning user and the auction's artwork

#### Scenario: No winner event handled gracefully

- **WHEN** Rails receives an `auction:ended` event with `winner_id: null`
- **THEN** the system SHALL NOT create a PaymentIntent
- **AND** SHALL log the no-winner outcome for admin review

#### Scenario: Malformed event does not crash subscriber

- **WHEN** Rails receives a message on `auction:events` that is not valid JSON or is missing required fields
- **THEN** the subscriber SHALL log the malformed message as an error
- **AND** SHALL continue processing subsequent messages normally
- **AND** SHALL NOT raise an unhandled exception

---

### Requirement: Auction Status Cache

Rails SHALL maintain a local cache of auction statuses updated via Redis events, enabling the artist dashboard to query auction states without making REST calls to Phoenix.

#### Scenario: State change event updates cache

- **WHEN** Rails receives `{ "type": "auction:state_changed", "auction_id": 42, "to": "active" }`
- **THEN** the system SHALL update its local cache entry for auction 42 to status `active`
- **AND** subsequent dashboard API queries for auction 42 SHALL return `active` without querying Phoenix