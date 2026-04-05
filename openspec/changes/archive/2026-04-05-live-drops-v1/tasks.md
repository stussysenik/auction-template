## 1. Phoenix — Rate Limiter Module

- [x] 1.1 Create `Auction.Engine.RateLimiter` module in `services/phoenix/lib/auction/engine/rate_limiter.ex`: ETS-backed token bucket that tracks `{user_id, auction_id}` → last action timestamp. Expose `check_rate/2` that returns `:ok` or `{:error, :rate_limited}`. Initialize ETS table in application supervisor. 1 second window.
- [x] 1.2 Wire rate limiting into `AuctionWeb.AuctionChannel`: call `RateLimiter.check_rate/2` before processing `claim` and `purchase` events. On rate limit, reply with `{:error, %{reason: "Too many requests. Please wait."}}` without calling the engine. Record the action timestamp on success.

## 2. Phoenix — Drop Queue GenServer

- [x] 2.1 Create `Auction.Engine.DropQueue` module in `services/phoenix/lib/auction/engine/drop_queue.ex`: GenServer per drop that tracks a queue of `{user_id, position, joined_at}` entries. Expose `join/2` (returns `{:ok, position, total}`), `get_position/2` (returns position or nil), `get_size/1`, and `freeze/1`. Register via `Auction.Engine.Registry` with `"queue:" <> auction_id` key.
- [x] 2.2 Add `queue:join` handler to `AuctionWeb.AuctionChannel`: validate mode is `live_drop` and status is `scheduled`, call `DropQueue.join/2`, reply with position and queue size. Reject with appropriate errors for non-drop or already-active auctions. Broadcast `queue:updated` with new total on each join.
- [x] 2.3 Wire drop queue into auction lifecycle: when a live drop transitions from `scheduled` to `active` in `Auction.Engine.Server`, call `DropQueue.freeze/1` and broadcast `drop:live` event to all channel subscribers. Add `DropQueue` to the application supervisor alongside the existing engine supervisor. Include `queue_position` and `queue_size` in the channel join reply for scheduled drops.

## 3. React — Mode-Aware Auction Room

- [x] 3.1 Extract the existing `AuctionRoom` component into `TimedAuctionRoom` in `packages/ui/src/components/TimedAuctionRoom.tsx` (move existing code, keep props interface). Update imports in `AuctionRoomView`.
- [x] 3.2 Create `DropRoom` component in `packages/ui/src/components/DropRoom.tsx` with CSS Module: two states — waiting room (queue join button, position display, total queue size, countdown to `starts_at`) and live room (Claim button, inventory count, sold-out state). Claim sends `claim` event on channel. Responds to `queue:joined`, `queue:updated`, `drop:live`, `claim:success` channel events.
- [x] 3.3 Create `OpenBiddingRoom` component in `packages/ui/src/components/OpenBiddingRoom.tsx` with CSS Module: current bid display, bid input form (reuses `useBid` hook), bid history, status text "Open — Artist will close". No countdown timer. If current user is owning artist (check `useCurrentUser` against auction's `artist_id`), show "Close Auction" button that sends `close` event. Button shows loading state, disables bid form on close.
- [x] 3.4 Create `FixedPriceRoom` component in `packages/ui/src/components/FixedPriceRoom.tsx` with CSS Module: fixed price display, "Buy Now" button that sends `purchase` event on channel. Inventory count with real-time updates from `purchase:success`. Sold-out state disables button and shows "Sold Out". No bid form, no bid history.
- [x] 3.5 Create shared `InventoryIndicator` component in `packages/ui/src/components/InventoryIndicator.tsx` with CSS Module: displays "N remaining" with animated pop effect on change using `scale` transform. Shows "Sold Out" when count is 0. Used by `DropRoom` and `FixedPriceRoom`.

## 4. React — Auction Room View Refactor

- [x] 4.1 Update `AuctionRoomView` in `packages/ui/src/views/AuctionRoomView.tsx`: read `mode` from the channel join state, branch to render `TimedAuctionRoom`, `DropRoom`, `OpenBiddingRoom`, or `FixedPriceRoom`. Pass mode-specific props from the `useAuction` hook (inventory_count, queue_position, queue_size, artist_id).
- [x] 4.2 Update `useAuction` hook in `packages/ui/src/hooks/useAuction.ts`: add state fields for `mode`, `inventoryCount`, `queuePosition`, `queueSize`, and `artistId` from channel join payload. Handle new channel events: `queue:joined`, `queue:updated`, `drop:live`, `claim:success`, `purchase:success`. Update `inventoryCount` on claim/purchase success.

## 5. Tests

- [x] 5.1 Add Phoenix ExUnit tests for `RateLimiter`: test within-window rejection, post-window acceptance, different users don't interfere, different auctions don't interfere.
- [x] 5.2 Add Phoenix ExUnit tests for `DropQueue`: test join returns incrementing positions, duplicate join returns existing position, freeze prevents new joins, get_size reflects queue length.
- [x] 5.3 Add Phoenix ExUnit tests for channel rate limiting and queue:join handler: test rate-limited claim returns error, queue:join on non-drop returns error, queue:join on scheduled drop returns position.
- [x] 5.4 Add Playwright E2E tests: timed auction renders timer, live drop shows queue and claim button, open bidding shows bid form without timer + artist close button, fixed price shows buy now button.
