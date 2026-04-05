## 1. Cross-Service Communication (Redis Pub/Sub)

- [x] 1.1 Add `Redix` dependency to Phoenix `mix.exs` and configure Redis connection in `config/`
- [x] 1.2 Create `Auction.Engine.EventPublisher` module — publishes structured JSON events to Redis channel `auction:events` on every state transition, bid, and auction end
- [x] 1.3 Wire `EventPublisher` into `Auction.Engine.Server.do_transition/2` — publish `auction:state_changed` events
- [x] 1.4 Wire `EventPublisher` into `Auction.Engine.Server.handle_call({:place_bid, ...})` — publish `bid:confirmed` events
- [x] 1.5 Wire `EventPublisher` into timed auction close path — publish `auction:ended` with `winner_id` and `final_price_cents`
- [x] 1.6 Add `redis` gem to Rails `Gemfile` and configure Redis connection in `config/initializers/redis.rb`
- [x] 1.7 Create `AuctionEventSubscriber` service in Rails — subscribes to `auction:events` Redis channel, parses JSON, dispatches to handlers
- [x] 1.8 Implement `auction:ended` handler in Rails — triggers `CheckoutService.create_payment_intent` for the winner
- [x] 1.9 Implement `auction:state_changed` handler in Rails — updates cached auction status for dashboard queries
- [x] 1.10 Start `AuctionEventSubscriber` in Rails initialization (initializer or `config/application.rb`)
- [x] 1.11 Write Phoenix ExUnit test: publish event to Redis, verify JSON structure and channel name
- [x] 1.12 Write Rails RSpec test: subscribe to Redis, receive a fabricated `auction:ended` event, verify PaymentIntent creation

## 2. Phoenix Channel Authentication (Shared Cookie)

- [x] 2.1 Implement `verify_session_token/1` in `AuctionWeb.UserSocket` — decode HMAC-SHA256 signed cookie using `AUTH_SECRET`, extract `user_id` and `role`, check expiry
- [x] 2.2 Update `UserSocket.connect/2` to read the `session` cookie from connection params, verify it, and assign `user_id` and `role` to the socket
- [x] 2.3 Add authorization check in `AuctionChannel.handle_in("close", ...)` — verify the socket's `role` is `artist` or `admin` and the `user_id` matches the auction's `artist_id`
- [x] 2.4 Write ExUnit test: connect to socket with a valid signed cookie, verify `user_id` is assigned
- [x] 2.5 Write ExUnit test: connect to socket with an expired cookie, verify connection is rejected
- [x] 2.6 Write ExUnit test: connect to socket with an invalid signature, verify connection is rejected
- [x] 2.7 Write ExUnit test: buyer attempts `close` on auction, verify rejection; artist attempts `close` on own auction, verify success

## 3. GenServer Crash Recovery Verification

- [x] 3.1 Create an auction, start it, place 5 bids, record the current state
- [x] 3.2 Kill the GenServer process via `Process.exit(pid, :kill)` (simulating crash)
- [x] 3.3 Verify the supervisor restarts the process and state rehydrates from DB (all 5 bids present, correct `current_price_cents`, correct `highest_bidder_id`)
- [x] 3.4 Place a new bid after recovery, verify it is accepted and persisted
- [x] 3.5 Write ExUnit test covering the full kill → recover → bid cycle
- [x] 3.6 Write ExUnit test for anti-snipe edge cases: bid at exactly T-30s (triggers extension), bid at T-0.001s (triggers extension), bid at T-31s (no extension), 3 rapid bids all within the snipe window (each extends further)

## 4. Bid Concurrency Validation

- [x] 4.1 Write ExUnit test: spawn two tasks that simultaneously call `Server.place_bid/3` with the same amount on the same auction — verify first is accepted, second gets `BID_TOO_LOW`
- [x] 4.2 Write ExUnit test: 100 concurrent bids on a single auction via `Task.async_stream` — verify all are serialized, no bids are lost, final state is consistent
- [x] 4.3 Write ExUnit test: concurrent claims on a live_drop with inventory=5 — verify exactly 5 succeed and the 6th gets `SOLD_OUT`

## 5. PWA Installability

- [x] 5.1 Create `packages/ui/public/` directory
- [x] 5.2 Create `packages/ui/public/manifest.json` with `name`, `short_name`, `start_url`, `display: standalone`, `theme_color`, `background_color`, and icon entries
- [x] 5.3 Generate minimal 192x192 and 512x512 SVG icons (black square, white "A" lettermark) and place in `packages/ui/public/`
- [x] 5.4 Add `<link rel="manifest" href="/manifest.json">` to `packages/ui/index.html`
- [x] 5.5 Add `<meta name="theme-color" content="#000000">` to `packages/ui/index.html`
- [x] 5.6 Register service worker in `packages/ui/src/main.tsx` — add `navigator.serviceWorker.register('/sw.js')` in a `load` event listener guarded by `'serviceWorker' in navigator`
- [x] 5.7 Configure Vite to compile `sw.ts` as a separate entry point and output to the build directory as `sw.js`
- [x] 5.8 Create offline fallback page component (`src/views/Offline.tsx`) — styled "You're offline" message using `--color-text-secondary` and `--font-size-lg` tokens
- [x] 5.9 Update service worker to serve the offline fallback for navigation requests when the network is unavailable
- [x] 5.10 Verify PWA installability: load the app in Chrome, confirm "Install" prompt appears in the address bar

## 6. View Transitions API

- [x] 6.1 Add `::view-transition-old(root)` and `::view-transition-new(root)` CSS rules to `src/tokens/animations.css` using `--animation-duration-base` and `--animation-easing` tokens
- [x] 6.2 Update `src/lib/navigation.ts` to export `navigateWithTransition(navigate, to)` — wraps `navigate()` call in `document.startViewTransition` when available, falls back to direct navigation
- [x] 6.3 Update `GalleryGrid` card click handler to use `navigateWithTransition` instead of direct `navigate()`
- [x] 6.4 Update `ArtworkDetail` artist name link to use `navigateWithTransition`
- [x] 6.5 Update `Navigation` component links to use `navigateWithTransition`
- [x] 6.6 Add `startViewTransition` type declaration to `src/vite-env.d.ts` or a global `.d.ts` file to prevent TypeScript errors

## 7. Pretext Text Measurement

- [x] 7.1 Update `src/lib/pretext.ts` — implement `prepare(text, fontFamily, fontSize)` and `layout(prepared, containerWidth)` functions using canvas-based measurement
- [x] 7.2 In `GalleryGrid`, use Pretext to compute card text heights before DOM insertion — pass artwork titles and artist names through Pretext with the gallery card font config
- [x] 7.3 Set computed heights on card elements via CSS custom property `--card-text-height` or inline style before render
- [x] 7.4 Add fallback: if Pretext returns 0 or throws, use `min-height` from `--space-xl` token (no layout shift, just slightly less optimal spacing)
- [x] 7.5 Write Cypress test: render `GalleryGrid` with long and short titles, verify no `getBoundingClientRect` calls during initial render (mock `Element.prototype.getBoundingClientRect` and assert not called)

## 8. White-Label Theme Override

- [x] 8.1 Create `packages/ui/src/tokens/theme-inverted.css` with `[data-theme="inverted"]` selector overriding all `--color-*` tokens (surface → black, text → white, accent → white, border → dark gray)
- [x] 8.2 Import `theme-inverted.css` in `src/main.tsx` after `base.css`
- [x] 8.3 Update `src/lib/theme.ts` to export `applyTheme(themeName)` function that sets `document.documentElement.dataset.theme = themeName` and `clearTheme()` that removes the attribute
- [x] 8.4 Write Cypress test: render `GalleryGrid` in default theme, screenshot; switch to inverted theme via `applyTheme('inverted')`, screenshot; assert pixel differences in background and text colors
- [x] 8.5 Audit all component CSS modules for hardcoded hex colors — grep for `#[0-9a-fA-F]{3,8}` outside of token files and replace with `var(--color-*)` references
- [x] 8.6 Verify Storybook `Tokens.stories.tsx` renders both default and inverted themes side by side

## 9. Navigation Component

- [x] 9.1 Create `packages/ui/src/components/Navigation.tsx` — renders logo text "AUCTION" (using `--font-size-xl`, `letter-spacing: 0.05em`), navigation links ("Gallery", "Artists") using `react-router-dom` `Link` components
- [x] 9.2 Create `packages/ui/src/components/Navigation.module.css` — `background: var(--color-surface)`, `border-bottom: 1px solid var(--color-border)`, flexbox layout, mobile responsive (stacked at `<640px`)
- [x] 9.3 Create `packages/ui/src/components/Navigation.stories.tsx` — default story and mobile viewport story
- [x] 9.4 Update `packages/ui/src/App.tsx` to render `<Navigation />` above the `<Routes>` component
- [x] 9.5 Ensure all navigation links meet 44px minimum touch target size on mobile
- [x] 9.6 Wire navigation links to use `navigateWithTransition` from the View Transitions integration

## 10. ErrorBoundary Component

- [x] 10.1 Create `packages/ui/src/components/ErrorBoundary.tsx` — React class component with `componentDidCatch` and `getDerivedStateFromError`, renders fallback UI with "Something went wrong" message and "Return to Gallery" button
- [x] 10.2 Style the fallback using `--color-text-secondary`, `--font-size-lg`, `--color-accent` tokens only
- [x] 10.3 Update `packages/ui/src/App.tsx` to wrap `<Routes>` with `<ErrorBoundary>`
- [x] 10.4 Write Cypress test: render a component that throws, verify ErrorBoundary fallback appears with the correct message and a working "Return to Gallery" link

## 11. Health Check Endpoints

- [x] 11.1 Create `GET /api/health` in Phoenix — ping PostgreSQL via `Repo.query("SELECT 1")`, ping Redis via `Redix.command(:redix, ["PING"])`, return JSON `{ status: "ok", service: "phoenix", db: "connected", redis: "connected" }` or 503 with failure details
- [x] 11.2 Add `Plug.Logger` and health route to Phoenix router outside the API pipeline (no auth required)
- [x] 11.3 Enhance Rails `GET /up` health check to also verify DB connectivity via `ActiveRecord::Base.connection.execute("SELECT 1")`
- [x] 11.4 Write Phoenix ExUnit test: hit `/api/health`, verify 200 response with expected JSON structure
- [x] 11.5 Verify Phoenix Dockerfile `HEALTHCHECK` directive points to `/api/health` and works with `curl`

## 12. Auction Channel State Sync on Reconnect

- [x] 12.1 Update `AuctionChannel.join/3` to return the last 10 bids (ordered by timestamp desc) in the join reply payload under a `recent_bids` key
- [x] 12.2 Include full auction state in join reply: `status`, `current_price_cents`, `ends_at`, `inventory_count`, `highest_bidder_id`, `bid_count`
- [x] 12.3 Write ExUnit test: join channel, verify reply contains `recent_bids` array with correct shape and ordering
- [x] 12.4 Update React `useWebSocket` hook to consume `recent_bids` from join reply and populate initial bid history state
- [x] 12.5 Update `AuctionRoomView` to render the `recent_bids` on initial load before any live events arrive

## 13. Seed Data Pipeline

- [x] 13.1 Update `services/rails/db/seeds.rb` to create 3 artists with profiles (names, bios, nationalities)
- [x] 13.2 Create 5 artwork records mapped to the images in `auction-items-images/` (title, medium, year, dimensions, starting price, artist association)
- [x] 13.3 Create `artwork_images` records for each artwork pointing to the image files in `../../auction-items-images/`
- [x] 13.4 Run `ColorExtractionService` on each artwork image and store results in `artwork_colors`
- [x] 13.5 Create sample auctions in various states: 1 `draft`, 1 `scheduled`, 2 `active` (1 timed, 1 open_bidding), 1 `closed` with bids
- [x] 13.6 Create a buyer user and an admin user for testing
- [x] 13.7 Verify `bin/rails db:reset` runs cleanly with the seed data (no errors, all records created)
- [x] 13.8 Create `auction-items-images/ASSETS.md` documenting each image: filename, dimensions, file size, description, mapped artwork title

## 14. React Component Wiring (Real Data)

- [x] 14.1 Update `ArtworkDetail` view to fetch 32-color palette from `/api/artworks/:id/colors` and render the `ColorPalette` component with real data
- [x] 14.2 Update `AuctionRoomView` to establish real Phoenix WebSocket connection via `useWebSocket` hook (not mock data) — connect to `auction:<id>` channel on mount
- [x] 14.3 Wire `AuctionRoom` component bid submission to push `new_bid` event through the WebSocket channel
- [x] 14.4 Wire live bid feed in `AuctionRoom` to subscribe to `bid:new` events and prepend entries in real-time
- [x] 14.5 Wire anti-snipe timer updates — subscribe to `extended` event and update countdown display with new `ends_at`
- [x] 14.6 Update `ArtistPage` to fetch artist data from `/api/artists/:slug` and render real artwork grid with status filters
- [x] 14.7 Update `Gallery` view to fetch artworks from `/api/artworks` and render `GalleryGrid` with real data including skeleton loading states

## 15. PROGRESS.md and Documentation Update

- [x] 15.1 Update `PROGRESS.md` "Current State" section to reflect v0.1.0-dev with all services scaffolded
- [x] 15.2 Update "What Works Today" table — mark completed items: Phoenix engine, Rails CRUD, React components, CI pipeline, etc.
- [x] 15.3 Add new "Completed Milestones" entry for v0.1.0 with evidence of working services
- [x] 15.4 Update "Known Limitations" — remove items that are now resolved, add any newly discovered ones
- [x] 15.5 Update "Test Coverage" table with actual test counts from Phoenix, Rails, React, and E2E suites

## 16. End-to-End Verification

- [x] 16.1 Run `docker-compose up` from a clean state — verify all 5 containers start (Phoenix, Rails, React via Vite dev, Postgres, Redis) and all health checks pass
- [x] 16.2 Run `docker-compose exec rails bin/rails db:reset` — verify migrations run and seed data loads
- [x] 16.3 Hit `http://localhost:5173` — verify React PWA loads with gallery grid showing seeded artworks
- [x] 16.4 Hit `http://localhost:3000/api/artworks` — verify Rails API returns seeded artwork JSON
- [x] 16.5 Hit `http://localhost:4000/api/auctions` — verify Phoenix API returns seeded auction JSON
- [x] 16.6 Hit `http://localhost:4000/api/health` — verify health check returns 200 with `db: "connected"` and `redis: "connected"`
- [x] 16.7 Verify both `services/phoenix/Dockerfile` and `services/rails/Dockerfile` build without errors using `docker build`
- [x] 16.8 Run `make test` — verify all test suites pass (Phoenix ExUnit, Rails RSpec, React build, E2E Playwright)
- [x] 16.9 Run `make lint` — verify all linting passes (Elixir formatter, RuboCop, ESLint)
- [x] 16.10 Verify GitHub Actions CI pipeline would pass on a clean checkout (all 8 jobs: lint, type-check, test-phoenix, test-rails, test-ui, storybook, e2e, release dry-run)
