# auction-engine

Delta spec for auction-engine capability — adds channel-level rate limiting and queue position tracking for live drops.

---

## ADDED Requirements

### Requirement: Channel Rate Limiting

The system SHALL enforce rate limiting on inbound `claim` and `purchase` channel events within `AuctionWeb.AuctionChannel`. Rate limiting SHALL be checked before forwarding to the auction engine GenServer.

#### Scenario: Rate-limited claim rejected

- **WHEN** a `claim` event is received from a user who sent a `claim` or `purchase` event on the same auction within the last 1 second
- **THEN** the channel SHALL reply with `{:error, %{reason: "Too many requests. Please wait."}}` without calling `Server.claim/2`

#### Scenario: Rate-limited purchase rejected

- **WHEN** a `purchase` event is received from a user who sent a `claim` or `purchase` event on the same auction within the last 1 second
- **THEN** the channel SHALL reply with `{:error, %{reason: "Too many requests. Please wait."}}` without calling `Server.purchase/2`

### Requirement: Queue Channel Events

The system SHALL handle `queue:join` inbound events on the auction channel for scheduled live drops. The channel SHALL route queue operations to the `DropQueue` GenServer.

#### Scenario: Queue join handled by channel

- **WHEN** a `queue:join` event is received on an auction channel where the auction mode is `live_drop` and status is `scheduled`
- **THEN** the channel SHALL call `DropQueue.join/2` with the auction_id and user_id
- **AND** SHALL reply with the user's queue position and total queue size

#### Scenario: Queue join rejected for non-drop auction

- **WHEN** a `queue:join` event is received on an auction channel where the auction mode is not `live_drop`
- **THEN** the channel SHALL reply with `{:error, %{reason: "Queue is only available for live drop auctions"}}`

#### Scenario: Queue join rejected for active drop

- **WHEN** a `queue:join` event is received on an auction channel where the auction is already `active`
- **THEN** the channel SHALL reply with `{:error, %{reason: "Drop is already live. Claim directly."}}`
