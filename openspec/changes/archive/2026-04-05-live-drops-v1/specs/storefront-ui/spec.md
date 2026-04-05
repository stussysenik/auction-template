# storefront-ui

Delta spec for storefront-ui capability — adds mode-specific auction room UIs, inventory display, and artist close button.

---

## ADDED Requirements

### Requirement: Mode-Aware Auction Room

The system SHALL render a mode-specific UI in the auction room based on the auction's `mode` field received from the channel join state. The `AuctionRoomView` SHALL branch to one of four sub-components: `TimedAuctionRoom`, `DropRoom`, `OpenBiddingRoom`, or `FixedPriceRoom`.

#### Scenario: Timed auction renders timer and bid form

- **WHEN** a buyer enters an auction room for a `timed` mode auction
- **THEN** the system SHALL render the existing timed auction interface: countdown timer, current bid display, bid input form, and bid history

#### Scenario: Live drop renders queue and claim interface

- **WHEN** a buyer enters an auction room for a `live_drop` mode auction that is `scheduled`
- **THEN** the system SHALL render a waiting room with: queue join button, the buyer's queue position (if joined), total queue size, and a countdown to drop start time
- **AND WHEN** the drop transitions to `active`, the system SHALL render: a "Claim" button, remaining inventory count, and a sold-out indicator when inventory reaches zero

#### Scenario: Open bidding renders bid form without timer

- **WHEN** a buyer enters an auction room for an `open_bidding` mode auction
- **THEN** the system SHALL render: current bid display, bid input form, bid history, and a status indicator showing "Open — Artist will close"
- **AND** the system SHALL NOT render a countdown timer

#### Scenario: Fixed price renders buy button

- **WHEN** a buyer enters an auction room for a `fixed_price` mode auction
- **THEN** the system SHALL render: the fixed price amount, a "Buy Now" button, remaining inventory count, and a sold-out indicator when inventory reaches zero
- **AND** the system SHALL NOT render a bid input form or bid history

### Requirement: Inventory Indicator

The system SHALL display a real-time inventory counter for `live_drop` and `fixed_price` auctions. The counter SHALL update on `claim:success` and `purchase:success` channel events.

#### Scenario: Inventory decrements in real-time

- **WHEN** a `claim:success` or `purchase:success` event is received on the auction channel
- **THEN** the inventory count display SHALL update to the new remaining count
- **AND** the update SHALL animate using a CSS `scale` transform (pop effect) with `--animation-duration-fast` timing

#### Scenario: Inventory reaches zero

- **WHEN** the inventory count reaches zero
- **THEN** the system SHALL display "Sold Out" in place of the inventory counter
- **AND** the "Claim" or "Buy Now" button SHALL be disabled
- **AND** the disabled button text SHALL change to "Sold Out"

### Requirement: Artist Close Button

The system SHALL display a "Close Auction" button in the `OpenBiddingRoom` when the current user is the owning artist. The button SHALL send a `close` event on the auction channel.

#### Scenario: Artist sees close button

- **WHEN** the owning artist enters an open bidding auction room
- **THEN** the system SHALL render a "Close Auction" button below the bid form
- **AND** the button SHALL be styled distinctly (using `--color-text-secondary` border) to differentiate from the bid submit button

#### Scenario: Artist closes the auction

- **WHEN** the owning artist clicks "Close Auction"
- **THEN** the system SHALL send a `close` event on the auction channel
- **AND** the button SHALL show a loading state during the request
- **AND** on success, the auction status SHALL update to "closing" and the bid form SHALL be disabled

#### Scenario: Non-artist does not see close button

- **WHEN** a buyer (non-artist) enters an open bidding auction room
- **THEN** the system SHALL NOT render the "Close Auction" button
