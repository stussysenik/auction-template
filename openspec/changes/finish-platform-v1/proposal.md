## Why

The platform has been scaffolded end-to-end: Phoenix auction engine with GenServer state machines, Rails admin/payment layer, React PWA storefront, design tokens, E2E test infrastructure, CI pipeline, and OpenSpec specs. Every service boots. Every route exists. Every model and migration is in place.

But scaffolded is not finished. The moat of this platform — the reason anyone would choose it over Shopify — is three things:

1. **BEAM reliability under flash-sale load** — GenServer-per-auction isolation, sub-100ms bid latency, anti-snipe correctness. This is the competitive advantage that no Ruby-only or Node-only platform can replicate.

2. **Zero platform tax** — Artists keep everything minus Stripe's 2.9% + 30¢. The codebase IS the asset. But this only matters if the codebase actually runs correctly in production and artists can onboard themselves without a developer.

3. **White-label design sovereignty** — One theme file swap rebrands the entire platform. But this only works if every visual value flows from tokens, no component hardcodes a color, and the theming pipeline is proven.

Right now these are architectural decisions on paper. The code exists but the system hasn't been proven end-to-end. This change finishes the work: wires the remaining gaps, proves the moat holds, and delivers a v1 that an artist collective can actually deploy under their own domain.

## What Changes

### Hardening the Moat

- Wire Phoenix ↔ Rails Redis pub/sub for auction lifecycle events (auction ended → Rails processes payment, bid confirmed → Rails updates dashboard stats)
- Prove GenServer crash recovery: kill a running auction process, verify it rehydrates correctly from DB, verify no bid is lost
- Add anti-snipe edge case coverage: bid at exactly T-30s, bid at T-0.001s, multiple rapid bids in the snipe window
- Validate bid serialization under concurrency: two simultaneous bids at the same price, first one wins, second gets `BID_TOO_LOW`
- Add health check endpoints to both services for Railway deploy verification

### Closing the Dogfooding Gap

- Create and register `manifest.json` for PWA installability
- Register the existing `sw.ts` service worker in the app entry point
- Add `public/` directory with `manifest.json`, icons, and favicon
- Implement View Transitions API for page navigation (progressive enhancement, no-op where unsupported)
- Wire Pretext text measurement into `GalleryGrid` for zero-reflow card height prediction
- Create white-label theme override files (`theme-inverted.css`) proving the token system works
- Add a shared `Navigation` component (header with logo, gallery link, artist links)
- Add `ErrorBoundary` React component for graceful failure rendering
- Add offline fallback UI component served by service worker

### Cross-Service Integration

- Ensure Phoenix auction channel join returns last 10 bids for state sync on reconnect
- Wire Rails `AuctionRoomView` to use real WebSocket connection (not just mock data)
- Ensure `ArtworkDetail` fetches and renders 32-color palette from `/api/artworks/:id/colors`
- Verify artist dashboard API returns correct stats from joined auction/payment data
- Add seed data: create the 5 artworks from `auction-items-images/` with extracted color palettes

### Production Readiness

- Add `ASSETS.md` index documenting the 5 artwork images
- Run color extraction pipeline on all seed artworks
- Update `PROGRESS.md` with current state and evidence
- Verify `docker-compose up` boots all services cleanly with health checks
- Ensure both Dockerfiles build without errors
- Verify CI pipeline passes on clean checkout

## Capabilities

### Modified Capabilities

- **`auction-engine`**: Redis pub/sub wiring for auction lifecycle events broadcast to Rails. Channel join returns last 10 bids for reconnect state sync. Health check endpoint.
- **`auth-system`**: Ensure Phoenix channel authentication reads and verifies the Rails session cookie via shared HMAC secret on WebSocket connect.
- **`artist-management`**: Seed data for 5 artworks with color palettes extracted. Dashboard stats verified against real joined data.
- **`payment-processing`**: Receive auction lifecycle events via Redis pub/sub to trigger payment flows.
- **`storefront-ui`**: PWA manifest, service worker registration, View Transitions API, Pretext text measurement, offline fallback, Navigation component, ErrorBoundary, theme override proof, real WebSocket wiring.
- **`design-system`**: White-label theme override file proving token-only theming. No hardcoded values lint verification.
- **`color-extraction`**: Seed pipeline running extraction on all 5 artworks and storing results.
- **`testing-infrastructure`**: Integration test proving auction lifecycle flows across Phoenix → Redis → Rails.

## Impact

- **No new services** — all changes are within existing service boundaries
- **Database** — no new migrations, just seed data
- **External dependencies** — no new external services (Redis already configured)
- **Files added** — ~15 new files (manifest, icons, nav component, error boundary, theme files, seed data, health checks)
- **Files modified** — ~20 existing files (wiring pub/sub, registering SW, adding health endpoints, updating PROGRESS)

## Dogfooding Evidence

This change is complete when:

1. `docker-compose up` boots all 4 services (Phoenix, Rails, React, Postgres, Redis) and all health checks pass
2. An artist can be created via Rails API, an artwork listed, and an auction started via Phoenix
3. A buyer can join the auction room via WebSocket, place a bid, see it broadcast to all connected clients
4. Anti-snipe extension triggers correctly when a bid lands in the final 30 seconds
5. The React PWA installs in a browser (manifest.json valid, service worker active)
6. Every color on every page comes from a CSS custom property (no hardcoded hex in components)
7. Swapping a theme file changes the entire storefront appearance without touching component code
8. The CI pipeline passes on a clean checkout with all lint, type-check, unit, component, and E2E tests green