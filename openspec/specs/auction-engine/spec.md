# auction-engine

Real-time bidding engine built with Phoenix (Elixir). Manages four auction modes (timed, live drop, open bidding, fixed price) via WebSocket channels with a strict state machine governing auction lifecycle. Designed for Supreme/Palace-grade reliability under flash-sale traffic spikes.

**Capability**: `auction-engine`
**Service**: Phoenix (Elixir)
**Database ownership**: `auctions`, `bids`, `auction_events`, `watchers` tables

---

## ADDED Requirements

### Requirement: Timed Auction Lifecycle

The system SHALL manage timed auctions with artist-configurable duration. The highest bid at expiration wins. An anti-snipe mechanism SHALL extend the auction by 2 minutes when any bid is placed within the final 30 seconds of the current end time. The anti-snipe extension MUST apply repeatedly if subsequent bids continue to land within the final 30 seconds of the extended end time.

#### Scenario: Create a timed auction

- **WHEN** an artist creates a new auction with `mode: "timed"`, a `duration_minutes` value, and a `starting_price`
- **THEN** the system SHALL create an auction record in `draft` state with the specified duration stored, and no `ends_at` timestamp until the auction transitions to `active`.

#### Scenario: Place a bid on a timed auction

- **WHEN** an authenticated buyer submits a bid on an `active` timed auction and the bid amount exceeds the current highest bid by at least the minimum increment
- **THEN** the system SHALL record the bid with a server-assigned timestamp, update the auction's `current_price`, and broadcast the new bid to all subscribers of the auction channel.

#### Scenario: Anti-snipe extension triggers

- **WHEN** a valid bid is placed on an `active` timed auction and the auction's `ends_at` timestamp is 30 seconds or fewer in the future
- **THEN** the system SHALL extend `ends_at` by exactly 2 minutes from the time the bid was placed, persist the new `ends_at`, and broadcast an `auction:extended` event to all channel subscribers.

#### Scenario: Auction ends naturally

- **WHEN** the current server time reaches or exceeds the `ends_at` timestamp of an `active` timed auction and no anti-snipe extension is in effect
- **THEN** the system SHALL transition the auction to `closing` state, lock out new bids, record the highest bidder as the provisional winner, and emit an `auction:closed` event.

#### Scenario: Auction ends after anti-snipe extensions

- **WHEN** the current server time reaches the most recently extended `ends_at` timestamp and no new bid arrives within the final 30 seconds
- **THEN** the system SHALL close the auction identically to a natural ending, with the highest bid at the final `ends_at` declared the winner.

---

### Requirement: Live Drop Queue

The system SHALL manage Supreme/Palace-style live drops with a finite inventory count and a first-come-first-served queue. Each item in a drop has a fixed price set by the artist. Queue position SHALL be determined by server-received timestamp, not client-sent timestamp.

#### Scenario: Drop goes live

- **WHEN** an admin or artist transitions a live drop auction from `scheduled` to `active`
- **THEN** the system SHALL open the auction channel, broadcast a `drop:live` event to all waiting subscribers, and begin accepting claim requests against the available inventory.

#### Scenario: Buyer claims an item

- **WHEN** an authenticated buyer sends a claim request on an `active` live drop and inventory count is greater than zero
- **THEN** the system SHALL atomically decrement the inventory count, assign the item to the buyer, record a `claim` event with server timestamp, and broadcast the updated remaining count to all channel subscribers.

#### Scenario: Inventory depletes to zero

- **WHEN** the last available item in a live drop is claimed
- **THEN** the system SHALL set inventory to zero, reject all subsequent claim requests with a `sold_out` error, and broadcast a `drop:sold_out` event to all channel subscribers.

#### Scenario: Sold-out state prevents further claims

- **WHEN** a buyer sends a claim request on a live drop with zero remaining inventory
- **THEN** the system SHALL reject the request immediately with error code `SOLD_OUT` and MUST NOT modify any auction state.

---

### Requirement: Open Bidding

The system SHALL manage open-ended auctions where no automatic timer governs closing. The auction remains `active` until the artist explicitly closes it. The highest bid at the moment of artist-initiated close wins.

#### Scenario: Create an open bidding auction

- **WHEN** an artist creates an auction with `mode: "open_bidding"` and a `starting_price`
- **THEN** the system SHALL create an auction record in `draft` state with no `ends_at` timestamp and no `duration_minutes`, indicating manual-close semantics.

#### Scenario: Place a bid on an open bidding auction

- **WHEN** an authenticated buyer submits a bid on an `active` open bidding auction and the bid exceeds the current highest bid by at least the minimum increment
- **THEN** the system SHALL record the bid, update `current_price`, and broadcast the new bid to all channel subscribers identically to timed auction bid handling.

#### Scenario: Artist closes an open bidding auction

- **WHEN** the owning artist sends a `close` command on an `active` open bidding auction
- **THEN** the system SHALL immediately transition the auction to `closing` state, lock out new bids, and record the current highest bidder as the provisional winner.

#### Scenario: Winner determined after artist close

- **WHEN** an open bidding auction transitions to `closing`
- **THEN** the system SHALL emit an `auction:closed` event containing the winning bid amount, winner user ID, and final bid count, and the auction MUST NOT accept any further bids.

---

### Requirement: Fixed Price Purchase

The system SHALL handle instant purchases at an artist-set fixed price. Fixed price listings MAY have an inventory count greater than one. Each purchase MUST be processed atomically to prevent overselling.

#### Scenario: Buyer purchases a fixed price item

- **WHEN** an authenticated buyer submits a purchase request on an `active` fixed price listing with available inventory
- **THEN** the system SHALL atomically decrement inventory, record a `purchase` event with server timestamp, associate the item with the buyer, and return a purchase confirmation.

#### Scenario: Item marked as sold

- **WHEN** a fixed price listing's inventory reaches zero after a purchase
- **THEN** the system SHALL transition the listing to `closed` state and broadcast an `item:sold_out` event to all channel subscribers.

#### Scenario: Inventory decremented on each purchase

- **WHEN** multiple concurrent purchase requests arrive for a fixed price listing with limited inventory
- **THEN** the system SHALL process them in server-received timestamp order, decrementing inventory atomically for each, and SHALL reject any request that would cause inventory to go below zero with error code `SOLD_OUT`.

---

### Requirement: Real-time Bid Streaming

The system SHALL broadcast bid updates to all clients connected to an auction's WebSocket channel. Broadcast latency from bid acceptance to client delivery MUST be under 100ms at the 95th percentile under normal load (up to 10,000 concurrent connections per auction).

#### Scenario: Bid placed broadcasts to all subscribers

- **WHEN** a valid bid is accepted on any auction mode
- **THEN** the system SHALL broadcast a `bid:new` event containing the bid amount, anonymized bidder identifier, server timestamp, and updated auction state to every client subscribed to that auction's Phoenix channel within 100ms.

#### Scenario: Client reconnects and receives current state

- **WHEN** a client disconnects and reconnects to an auction channel
- **THEN** the system SHALL send a `state:sync` payload on join containing the current auction status, current price, time remaining (if timed), bid count, and the last 10 bids, so the client can render the correct state without a full page reload.

#### Scenario: Multiple concurrent bids resolved by server timestamp

- **WHEN** two or more bids arrive concurrently for the same auction
- **THEN** the system SHALL serialize them using the database transaction timestamp as the authoritative ordering, accept the first valid bid, and re-validate subsequent bids against the updated price before accepting or rejecting each.

---

### Requirement: Bid Validation

The system SHALL validate every incoming bid before acceptance. Validation MUST occur within the Phoenix channel handler before any state mutation. Rejected bids MUST return a structured error to the submitting client only, without broadcasting to other subscribers.

#### Scenario: Bid below minimum increment rejected

- **WHEN** a buyer submits a bid that does not exceed the current highest bid by at least the configured minimum increment
- **THEN** the system SHALL reject the bid with error code `BID_TOO_LOW`, include the current price and required minimum in the error payload, and MUST NOT record the bid or broadcast it.

#### Scenario: Bid on closed auction rejected

- **WHEN** a buyer submits a bid on an auction whose state is not `active`
- **THEN** the system SHALL reject the bid with error code `AUCTION_NOT_ACTIVE`, include the current auction state in the error payload, and MUST NOT modify any auction data.

#### Scenario: Unauthenticated bid rejected

- **WHEN** a bid or claim request arrives on any auction channel from a connection that does not carry a valid signed authentication token
- **THEN** the system SHALL reject the request with error code `UNAUTHORIZED`, close the channel subscription, and log the attempt for security monitoring.

---

### Requirement: Auction State Machine

The system SHALL enforce a strict state machine for all auction types. Valid states are: `draft`, `scheduled`, `active`, `closing`, `closed`, `settled`. Transitions MUST follow the defined graph. Any attempt to perform an invalid transition SHALL be rejected and logged.

**Valid transitions:**

| From        | To          | Trigger                                  |
|-------------|-------------|------------------------------------------|
| `draft`     | `scheduled` | Artist publishes auction with future start time |
| `draft`     | `active`    | Artist publishes auction with immediate start |
| `scheduled` | `active`    | Server clock reaches scheduled start time |
| `active`    | `closing`   | Timer expires, artist closes, or inventory depletes |
| `closing`   | `closed`    | Final settlement validation completes    |
| `closed`    | `settled`   | Payment captured and confirmed via Stripe |

#### Scenario: Valid state transition succeeds

- **WHEN** the system or an authorized actor triggers a state transition that matches a valid row in the transition table
- **THEN** the system SHALL update the auction's state, record an `auction_event` with the previous state, new state, trigger reason, and server timestamp, and broadcast a `state:changed` event to all channel subscribers.

#### Scenario: Invalid state transition rejected

- **WHEN** any actor attempts a state transition not defined in the transition table (e.g., `draft` to `closed`, `settled` to `active`, or `closing` to `draft`)
- **THEN** the system SHALL reject the transition with error code `INVALID_TRANSITION`, include the current state and attempted target state in the error payload, log the attempt with actor identity and timestamp, and MUST NOT modify the auction's state.

---

### Requirement: Channel Rate Limiting

The system SHALL enforce rate limiting on inbound `claim` and `purchase` channel events within `AuctionWeb.AuctionChannel`. Rate limiting SHALL be checked before forwarding to the auction engine GenServer.

#### Scenario: Rate-limited claim rejected

- **WHEN** a `claim` event is received from a user who sent a `claim` or `purchase` event on the same auction within the last 1 second
- **THEN** the channel SHALL reply with `{:error, %{reason: "Too many requests. Please wait."}}` without calling `Server.claim/2`

#### Scenario: Rate-limited purchase rejected

- **WHEN** a `purchase` event is received from a user who sent a `claim` or `purchase` event on the same auction within the last 1 second
- **THEN** the channel SHALL reply with `{:error, %{reason: "Too many requests. Please wait."}}` without calling `Server.purchase/2`

---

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
