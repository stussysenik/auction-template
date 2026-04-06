# auction-page

Focused single-auction page at `/auctions/:id`. Renders a two-panel layout — artwork image on the left (top on mobile) and mode-specific auction controls on the right (bottom on mobile). The existing room components (`AuctionRoom`, `DropRoom`, `OpenBiddingRoom`, `FixedPriceRoom`) become the controls panel content. Supports all four auction modes in one unified shell. When the Phoenix backend is unavailable the page SHALL fall back to mock data without breaking.

**Capability**: `auction-page`
**Service**: React (Vite) — `packages/ui`
**Route**: `/auctions/:id`

---

## ADDED Requirements

### Requirement: Two-Panel Page Layout

The page SHALL render a two-panel responsive grid. On viewports wider than 768px the image panel occupies the left column and the controls panel occupies the right column. On viewports at or below 768px the panels stack vertically with the image on top and controls below.

The layout MUST be implemented with native CSS Grid. No JavaScript layout calculations are permitted. Both panels SHALL fill the full viewport height minus the navigation bar on desktop so the controls panel can scroll independently when bid history is long.

#### Scenario: Desktop two-column layout renders

- **WHEN** a buyer navigates to `/auctions/:id` on a viewport wider than 768px
- **THEN** the page SHALL render a two-column CSS Grid with the image panel occupying the left column and the controls panel occupying the right column
- **AND** the controls panel SHALL be independently scrollable when its content overflows the viewport height
- **AND** no horizontal scroll SHALL occur at any viewport width >= 320px

#### Scenario: Mobile single-column layout stacks correctly

- **WHEN** a buyer navigates to `/auctions/:id` on a viewport at or below 768px
- **THEN** the image panel SHALL render above the controls panel in a single-column stack
- **AND** the artwork image SHALL be displayed at its natural aspect ratio without cropping
- **AND** touch targets within the controls panel MUST be at least 44x44 CSS pixels

#### Scenario: Breakpoint transition is seamless

- **WHEN** the viewport width crosses the 768px threshold (e.g., browser window resized or orientation changes)
- **THEN** the layout SHALL reflow between single-column and two-column without a page reload
- **AND** no layout shift SHALL occur for content already rendered above the fold

---

### Requirement: Artwork Display Panel

The image panel SHALL display the full artwork image, artwork title, a linked artist name, and an optional description. The image MUST render without distortion using `object-fit: contain` or `object-fit: cover` with an explicit `aspect-ratio` or fixed container height. A Boneyard skeleton placeholder SHALL occupy the image area until the image finishes loading.

#### Scenario: Artwork image loads with skeleton

- **WHEN** the auction page loads
- **THEN** the image panel SHALL immediately render a Boneyard skeleton placeholder matching the image container dimensions
- **AND** the skeleton SHALL display the CSS shimmer animation using GPU-accelerated `translateX` transforms
- **AND WHEN** the image finishes loading the skeleton SHALL be hidden and the image SHALL fade in using `opacity: 0 → 1` over `--animation-image-reveal` duration

#### Scenario: Artist name links to artist page

- **WHEN** the artwork data is available
- **THEN** the artist name SHALL render as an anchor element (`<a>`) that navigates to `/artists/:slug` on click
- **AND** the link MUST be keyboard-navigable with a visible focus indicator

#### Scenario: Description renders when present

- **WHEN** the artwork has a non-empty `description` field
- **THEN** the description SHALL render below the artist name using `line-height` >= 1.6 and `max-width` of `--prose-max-width` (default 65ch)

#### Scenario: Description omitted when absent

- **WHEN** the artwork has a null or empty `description` field
- **THEN** no description element SHALL be rendered and no placeholder text SHALL appear in its place

---

### Requirement: Timed Auction Controls

When `auction_mode` is `timed` the controls panel SHALL render the `AuctionRoom` component as its content. This provides a countdown timer, current bid display, bid input form, bid history, and anti-snipe indicator.

The countdown timer MUST use `font-variant-numeric: tabular-nums` to prevent layout shift as digits change. The timer SHALL tick every second using `setInterval` and MUST NOT use `requestAnimationFrame` for the interval itself (rAF is acceptable for CSS-triggered visual updates only).

#### Scenario: Countdown timer ticks in real time

- **WHEN** a timed auction is `active` and the controls panel renders
- **THEN** the countdown timer SHALL display the remaining time in `HH:MM:SS` or `MM:SS` format
- **AND** the displayed value SHALL decrement by one second on each tick
- **AND** the timer MUST use `font-variant-numeric: tabular-nums` to prevent layout shift

#### Scenario: Timer reaches zero and auction ends

- **WHEN** the countdown timer reaches zero
- **THEN** the timer display SHALL show `0:00` and the bid input form SHALL be disabled
- **AND** the controls panel SHALL display an "Auction Ended" status indicator
- **AND** no further bid submissions SHALL be accepted client-side

#### Scenario: Anti-snipe extension banner appears

- **WHEN** the Phoenix channel broadcasts a `timer_extended` event (or the `antiSnipeExtended` prop is `true` in mock mode)
- **THEN** the controls panel SHALL display the anti-snipe banner: "Time extended — anti-snipe protection active"
- **AND** the countdown timer SHALL update to reflect the new `ends_at` time without a page reload

#### Scenario: Bid form enforces minimum increment

- **WHEN** the timed auction controls are active and a buyer interacts with the bid input
- **THEN** the input's `min` attribute SHALL be set to `currentPrice + minIncrement`
- **AND** the "Place Bid" button SHALL remain disabled until the entered value meets or exceeds the minimum bid

---

### Requirement: Live Drop Controls

When `auction_mode` is `live_drop` the controls panel SHALL render the `DropRoom` component as its content. The component presents two sub-states driven by auction `status`: a waiting room (`scheduled`) and a live claim room (`active`).

#### Scenario: Waiting room renders with queue join

- **WHEN** a live drop auction is in `scheduled` status and the buyer has not yet joined the queue
- **THEN** the controls panel SHALL display a countdown to `startsAt`, a "Join Queue" button, and the total number of people waiting
- **AND** the countdown SHALL update at most once per second while the page is visible

#### Scenario: Queue position shown after joining

- **WHEN** a buyer clicks "Join Queue" and the server confirms their position
- **THEN** the "Join Queue" button SHALL be replaced with the buyer's queue position (e.g., "#4 in line")
- **AND** the total queue size SHALL continue to update as other buyers join

#### Scenario: Drop goes live and claim interface renders

- **WHEN** the auction status transitions from `scheduled` to `active` (via channel event or prop change)
- **THEN** the waiting room sub-state SHALL be replaced by the live claim room sub-state
- **AND** the controls panel SHALL show the "Claim" button and the `InventoryIndicator` with remaining count
- **AND** the transition SHALL occur without a page reload

#### Scenario: Claim button disabled when sold out

- **WHEN** the inventory count reaches zero during a live drop
- **THEN** the "Claim" button SHALL be disabled and its label SHALL change to "Sold Out"
- **AND** the `InventoryIndicator` SHALL reflect zero remaining items

---

### Requirement: Open Bidding Controls

When `auction_mode` is `open_bidding` the controls panel SHALL render the `OpenBiddingRoom` component. The interface is identical to timed auction controls except there is no countdown timer. A status indicator reading "Open — Artist will close" SHALL be visible for the duration the auction is `active`.

The owning artist SHALL see an additional "Close Auction" button below the bid form. Buyers who are not the owning artist MUST NOT see this button.

#### Scenario: Status indicator shows open state

- **WHEN** an open bidding auction is `active`
- **THEN** the status indicator SHALL display "Open — Artist will close"
- **AND** no countdown timer element SHALL appear anywhere in the controls panel

#### Scenario: Artist close button is visible to the owner

- **WHEN** the current authenticated user is the artist who owns the auction
- **THEN** a "Close Auction" button SHALL appear below the bid form
- **AND** the button SHALL be visually distinct from the primary "Place Bid" button (using `--color-text-secondary` border styling)

#### Scenario: Artist closes the auction

- **WHEN** the owning artist clicks "Close Auction"
- **THEN** the button SHALL enter a loading state with label "Closing..."
- **AND** on success the auction status SHALL update to "closing", the bid form SHALL be disabled, and the status indicator SHALL update accordingly

#### Scenario: Non-artist cannot see close button

- **WHEN** a buyer who is not the owning artist views an open bidding auction room
- **THEN** the "Close Auction" button SHALL NOT be rendered in the DOM

---

### Requirement: Fixed Price Controls

When `auction_mode` is `fixed_price` the controls panel SHALL render the `FixedPriceRoom` component. The interface shows the artwork price, a "Buy Now" button, and the `InventoryIndicator`. No bid input, bid history, or timer is shown.

#### Scenario: Fixed price and buy now render

- **WHEN** a buyer views a fixed price auction that is `active` with available inventory
- **THEN** the controls panel SHALL display the fixed price amount with a currency symbol
- **AND** a "Buy Now" button SHALL be present and enabled
- **AND** the `InventoryIndicator` SHALL display the remaining count

#### Scenario: Buy now button triggers purchase

- **WHEN** a buyer clicks "Buy Now"
- **THEN** the button SHALL enter a loading state with label "Processing..."
- **AND** on a successful purchase the inventory count SHALL decrement by one
- **AND** if inventory reaches zero the button SHALL be disabled with label "Sold Out"

#### Scenario: Sold-out state when inventory is zero

- **WHEN** the fixed price listing has zero remaining inventory or `status` is `sold`
- **THEN** the "Buy Now" button SHALL be disabled with label "Sold Out"
- **AND** no bid form or bid history SHALL appear

---

### Requirement: Bid History Display

All bidding modes (`timed`, `open_bidding`) SHALL render a bid history section within their respective room components. The bid history SHALL list bids in reverse chronological order (most recent first). Each entry SHALL display: anonymized bidder alias, bid amount with currency symbol, and a human-readable timestamp.

New bid entries received via WebSocket SHALL prepend to the list and animate in using `translateY(-8px) → translateY(0)` with `opacity: 0 → 1` over `--animation-duration-fast`. The current price display SHALL animate with a `scale(1.05) → scale(1)` pop effect on each new bid.

#### Scenario: Bid history renders in reverse chronological order

- **WHEN** the auction page loads with existing bids
- **THEN** the bid history list SHALL render with the most recent bid first
- **AND** each entry SHALL display the bidder alias, formatted amount (e.g., "$1,200"), and time (e.g., "2:34 PM")

#### Scenario: New bid entry animates in

- **WHEN** a new bid is received (via channel event or prop update)
- **THEN** the new entry SHALL be prepended to the list using a CSS `translateY(-8px) → translateY(0)` + `opacity: 0 → 1` transition
- **AND** the animation MUST use only `transform` and `opacity` (no layout-triggering properties)
- **AND** the current price display SHALL simultaneously animate with `scale(1.05) → scale(1)`

#### Scenario: Empty bid history state

- **WHEN** no bids have been placed on the auction
- **THEN** the bid history section SHALL display "No bids yet" in `--color-text-secondary`
- **AND** no empty list element SHALL remain in the DOM

---

### Requirement: Auction Status States

The page shell and controls panel SHALL respond to four distinct auction status states: `upcoming`, `active`, `ended`, `sold`. Each state affects the overall page presentation and the enabled/disabled state of interactive controls.

A status badge SHALL be visible in the controls panel header at all times, reflecting the current state. The badge styling SHALL match the design system status badge conventions.

#### Scenario: Upcoming state renders correctly

- **WHEN** the auction `status` is `upcoming` (or `scheduled` for live drop)
- **THEN** the page SHALL display an "Upcoming" status badge
- **AND** the bid input or buy/claim button SHALL be disabled with a tooltip or label explaining the auction has not started
- **AND** for live drop mode the queue join flow SHALL be available during `scheduled` status

#### Scenario: Active state enables all controls

- **WHEN** the auction `status` is `active`
- **THEN** the appropriate bid form, claim button, or buy button SHALL be enabled
- **AND** the status badge SHALL read "Active" (or "Live" for live drop)
- **AND** real-time updates SHALL be processed and reflected immediately

#### Scenario: Ended state disables controls

- **WHEN** the auction `status` is `ended` or `closing`
- **THEN** all bid inputs, claim buttons, and buy buttons SHALL be disabled
- **AND** the status badge SHALL read "Ended"
- **AND** the bid history SHALL remain visible and scrollable

#### Scenario: Sold state shows completion

- **WHEN** the auction `status` is `sold` or `closed`
- **THEN** the status badge SHALL read "Sold"
- **AND** the controls panel SHALL display the final winning bid amount (for bidding modes) or a sold confirmation
- **AND** no interactive purchase or bid controls SHALL be rendered

---

### Requirement: Real-Time Updates via WebSocket

When the Phoenix backend is available the page SHALL establish a WebSocket connection to the Phoenix `auction:<id>` channel on mount. The connection SHALL be managed by a custom `useAuctionChannel` hook that handles join, event subscription, and cleanup on unmount.

The hook SHALL subscribe to the following channel events and update local state accordingly:

| Event | Effect |
|---|---|
| `bid:new` | Prepend bid to history, update `currentPrice` |
| `state:changed` | Update auction `status` |
| `timer_extended` | Update `timeRemaining` and show anti-snipe banner |
| `drop:live` | Transition `DropRoom` from scheduled to active state |
| `claim:success` | Decrement inventory count |
| `purchase:success` | Decrement inventory count |
| `drop:sold_out` | Set inventory to zero |

#### Scenario: Channel joined on page load

- **WHEN** the auction page mounts and the Phoenix socket is reachable
- **THEN** the `useAuctionChannel` hook SHALL connect to the socket at `ws://<VITE_PHOENIX_URL>/socket/websocket`
- **AND** SHALL join the channel `auction:<id>` where `<id>` is the route param
- **AND** SHALL initialize auction state from the channel join reply payload (`state:sync`)

#### Scenario: New bid updates all connected clients

- **WHEN** any buyer places a valid bid and the server broadcasts `bid:new`
- **THEN** all clients connected to `auction:<id>` SHALL receive the event
- **AND** each client SHALL prepend the new bid entry to the history list
- **AND** each client SHALL update the current price display
- **AND** the update SHALL complete within 100ms of the broadcast reaching the client

#### Scenario: Channel reconnects after disconnect

- **WHEN** the WebSocket connection is lost and then re-established
- **THEN** the `useAuctionChannel` hook SHALL rejoin the channel automatically
- **AND** SHALL receive a fresh `state:sync` payload and re-render with the authoritative server state
- **AND** no stale or duplicate bid entries SHALL appear in the history

#### Scenario: Unmount cleans up channel subscription

- **WHEN** the buyer navigates away from the auction page
- **THEN** the `useAuctionChannel` hook cleanup function SHALL leave the Phoenix channel
- **AND** SHALL disconnect the socket to prevent memory leaks and ghost subscribers

---

### Requirement: Mock Data Fallback

When the Phoenix backend is unavailable (connection refused, `VITE_PHOENIX_URL` unset, or channel join fails) the page SHALL render using mock auction data without throwing an error or displaying a broken state. The mock data SHALL include a realistic artwork, artist profile, bid history, and auction state for each supported auction mode.

Mock data SHALL be sourced from `packages/ui/src/lib/mock.ts`. The page SHALL detect backend availability by catching the channel join error and switching to mock mode automatically.

#### Scenario: Page renders with mock data when backend is down

- **WHEN** the Phoenix backend is unreachable and the channel join fails
- **THEN** the page SHALL automatically switch to mock data mode
- **AND** SHALL render a full auction page using data from `mock.ts` with no visible error to the buyer
- **AND** a console warning SHALL be emitted: `[auction-page] Phoenix unavailable — using mock data`
- **AND** interactive controls (bid form, buy button) SHALL function with mock handlers that log to the console

#### Scenario: Mock mode supports all four auction modes

- **WHEN** the page is rendered in mock mode with `?mock=timed`, `?mock=live_drop`, `?mock=open_bidding`, or `?mock=fixed_price` query params
- **THEN** the controls panel SHALL render the corresponding room component (`AuctionRoom`, `DropRoom`, `OpenBiddingRoom`, `FixedPriceRoom`)
- **AND** mock bid history, inventory, and auction state SHALL match the selected mode
- **AND** the mode selector query param SHALL be respected only when the backend is unavailable or the `?mock` param is explicitly present

#### Scenario: Mock data uses MillerScottie content

- **WHEN** mock mode is active and no specific `?mock` param is provided
- **THEN** the default mock auction SHALL use a real MillerScottie painting (title, Cargo CDN image URL, artist name "MillerScottie")
- **AND** the mock artist link SHALL point to `/artists/mlsc-studio`
- **AND** the mock bid history SHALL contain at least three realistic bid entries with aliased bidder names
