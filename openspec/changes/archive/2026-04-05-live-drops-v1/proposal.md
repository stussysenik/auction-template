## Why

The auction engine backend supports all four modes (timed, live drop, open bidding, fixed price) but the frontend only renders a timed-auction interface — countdown timer + bid form. Buyers entering a live drop see a broken experience: no queue position, no "Claim" button, no inventory indicator. Open bidding auctions show a timer counting to zero (they have no timer). Fixed price items show a bid form instead of a "Buy Now" button. Every non-timed mode is unusable from the UI despite being fully implemented on the server.

Additionally, live drops need a Supreme/Palace-grade queue system: a waiting room before the drop goes live, server-assigned queue positions to prevent front-running, and rate limiting to block bot claims.

## What Changes

- **Mode-specific auction UI** — the `AuctionRoom` component becomes mode-aware, rendering distinct interfaces for each of the four auction modes instead of a single timed-auction layout
- **Live Drop queue system** — Phoenix channel-based waiting room with server-assigned queue positions, countdown to drop, real-time inventory tracking, and "Claim" button that fires on drop go-live
- **Open Bidding UI** — bid form without countdown timer, plus an artist-visible "Close Auction" button that appears only for the owning artist
- **Fixed Price UI** — "Buy Now" button at the set price, inventory counter, sold-out state
- **Anti-bot rate limiting** — Phoenix channel-level rate limiting on claim and purchase events (max 1 per second per user), with server-side enforcement
- **Inventory display** — real-time remaining-units indicator for live drop and fixed price modes, with animated transitions on claim/purchase

## Capabilities

### New Capabilities

- `drop-queue-system`: Phoenix waiting room for live drops — queue join, position tracking, drop countdown, FIFO claim processing with rate limiting

### Modified Capabilities

- `storefront-ui`: Mode-aware `AuctionRoom` component rendering distinct UI for timed/drop/open/fixed modes, plus inventory display and artist close button
- `auction-engine`: Channel-level rate limiting on claim/purchase events, queue position tracking for live drops

## Impact

- **React app** (`packages/ui/`): Refactor `AuctionRoom` component into mode-specific sub-components, new hooks for drop queue and inventory state
- **Phoenix** (`services/phoenix/`): New queue GenServer for drop waiting rooms, rate limiter module, channel enhancements for queue events
- **E2E tests** (`e2e/`): New Playwright tests for each auction mode UI
- **Component tests**: Cypress tests for mode-specific auction room variants
