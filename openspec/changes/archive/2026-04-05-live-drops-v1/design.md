## Context

The Phoenix auction engine (`Auction.Engine.Server`) already handles all four modes via GenServer-per-auction. The WebSocket channel (`AuctionWeb.AuctionChannel`) supports `new_bid`, `claim`, `purchase`, and `close` inbound events. The React `AuctionRoom` component currently renders only a timed-auction UI regardless of mode. The `useAuction` and `useBid` hooks manage WebSocket state but are timed-auction-centric (countdown timer, bid amount).

**What exists:**
- Phoenix: GenServer with `place_bid/3`, `claim/2`, `purchase/2`, `close/1`, `transition/2` + `State` struct with `mode`, `status`, `inventory_count`, `ends_at`
- Channel: join returns `%{state, recent_bids}`, broadcasts `bid:new`, `status:changed`, `extended`, `claim:success`, `purchase:success`
- React: `AuctionRoom` component (timed only), `AuctionRoomView` view, `useAuction` hook, `useBid` hook

## Goals / Non-Goals

**Goals:**
- Each auction mode renders a purpose-built UI matching its interaction model
- Live drops get a waiting room with queue positions before the drop goes live
- Anti-bot rate limiting prevents rapid-fire claim/purchase spam
- Artists can close open bidding auctions from the UI
- Inventory count updates in real-time for drop and fixed price modes

**Non-Goals:**
- CAPTCHA or proof-of-work — too aggressive for v1; rate limiting is sufficient
- Queue priority tiers (VIP, early access) — all users are equal in v1
- Inventory management admin UI — artists set inventory at listing creation (already exists)
- Multi-item cart for fixed price — one purchase per click

## Decisions

### 1. Mode-aware component branching in AuctionRoomView

The `AuctionRoomView` reads `mode` from the channel join state and renders the appropriate sub-component: `TimedAuctionRoom` (existing, extracted), `DropRoom`, `OpenBiddingRoom`, or `FixedPriceRoom`. Each sub-component receives the same `useAuction` hook data but renders a mode-appropriate UI.

**Alternative considered:** Single component with conditional blocks per mode. Rejected because the four modes have fundamentally different interaction models (timer vs queue vs manual close vs instant buy) and mixing them in one component would be unreadable.

### 2. Drop queue via Phoenix GenServer (`Auction.Engine.DropQueue`)

A separate GenServer per drop tracks the waiting room. When a drop is `scheduled`, users join the queue via the channel. The server assigns monotonically increasing positions based on join order (server timestamp). When the drop transitions to `active`, the queue is frozen and users are served FIFO. The queue state includes: `queue` (ordered list of `{user_id, position, joined_at}`), `total_in_queue`, and `drop_starts_at`.

**Alternative considered:** Queue managed inside the existing `Auction.Engine.Server`. Rejected because the waiting room is a pre-auction concept (users queue before the auction is active) and mixing it into the auction state machine adds unnecessary complexity.

### 3. Rate limiting via a simple token bucket per user per auction

A `Auction.Engine.RateLimiter` module uses `:ets` to track the last action timestamp per `{user_id, auction_id}`. Claims and purchases are rejected if less than 1 second has elapsed since the last action from that user on that auction. The ETS table is created in the application supervisor and is shared across all GenServers.

**Alternative considered:** Phoenix rate limiting plug. Rejected because this is WebSocket channel traffic, not HTTP.

### 4. Artist close button via `useCurrentUser` in AuctionRoomView

The `OpenBiddingRoom` component checks if the current user is the owning artist (comparing `user.artist.id` with the auction's `artist_id` from the join state). If so, it renders a "Close Auction" button that sends the `close` event on the channel.

**Alternative considered:** Separate artist control panel. Rejected as over-engineering for a single button.

### 5. Inventory display as a shared `InventoryIndicator` component

A small reusable component renders the remaining inventory count with an animated transition on change. Used by both `DropRoom` and `FixedPriceRoom`. Updates come from the existing `claim:success` and `purchase:success` channel broadcasts.

## Risks / Trade-offs

**[Risk] Queue position is server-assigned but not cryptographically fair** — Users with lower latency get earlier positions. → **Mitigation:** Acceptable for v1. Future: add a randomized lottery period before FIFO ordering.

**[Risk] Rate limiter uses ETS which is not distributed** — On multi-node deployments, a user could circumvent by hitting different nodes. → **Mitigation:** Single-node deployment for v1. Future: use Redis or CRDT-based counters.

**[Risk] Drop queue GenServer is a new process per drop** — Adds memory overhead. → **Mitigation:** Queue is lightweight (list of user IDs). Drops are infrequent. GenServer terminates after the drop completes.
