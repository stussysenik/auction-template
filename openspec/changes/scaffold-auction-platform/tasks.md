## 1. Monorepo Scaffold

- [x] 1.1 Create `services/phoenix/` — `mix phx.new auction --no-html --no-assets --no-mailer`
- [x] 1.2 Create `services/rails/` — `rails new rails --api --database=postgresql --skip-test`
- [x] 1.3 Create `packages/ui/` — `npm create vite@latest ui -- --template react-ts`
- [x] 1.4 Create `e2e/` — Playwright project with `npx playwright init`
- [x] 1.5 Create `docker-compose.yml` with Phoenix, Rails, Postgres, Redis services
- [x] 1.6 Create root `Makefile` with targets: `up`, `down`, `setup`, `test`, `lint`
- [x] 1.7 Configure `.gitignore` for all three services
- [x] 1.8 Verify `docker-compose up` boots all services and they can reach Postgres

## 2. Database Schema (Rails-owned)

- [x] 2.1 Create Rails migration: `artists` table (name, bio, nationality, profile_image_url, stripe_account_id, role)
- [x] 2.2 Create Rails migration: `users` table (email, magic_link_token, magic_link_expires_at, role, artist_id nullable)
- [x] 2.3 Create Rails migration: `artworks` table (title, description, medium, year, dimensions, starting_price, artist_id, status, auction_mode)
- [x] 2.4 Create Rails migration: `artwork_images` table (artwork_id, url, position, alt_text)
- [x] 2.5 Create Rails migration: `artwork_colors` table (artwork_id, hex, lab_l, lab_a, lab_b, coverage_pct, sort_order)
- [x] 2.6 Create Rails migration: `payments` table (user_id, artwork_id, amount_cents, currency, stripe_payment_intent_id, status)
- [x] 2.7 Create Phoenix-owned migrations via Ecto: `auctions`, `bids`, `auction_events`, `watchers` tables (prefixed `auction_`)
- [x] 2.8 Configure Ecto read-only schemas for Rails-owned tables
- [x] 2.9 Run migrations and verify schema from both services

## 3. Authentication (Rails)

- [x] 3.1 Implement magic link token generation (SecureRandom, 15-minute expiry)
- [x] 3.2 Create `POST /auth/login` endpoint — accepts email, generates and "sends" magic link
- [x] 3.3 Create `GET /auth/verify` endpoint — verifies token, creates session cookie
- [x] 3.4 Implement signed session cookie with `MessageVerifier` (shared secret via ENV)
- [x] 3.5 Create session middleware for Rails API authentication
- [x] 3.6 Implement role-based authorization (buyer, artist, admin)
- [x] 3.7 Configure Phoenix to verify Rails session cookie via shared secret
- [x] 3.8 Write auth tests: token generation, verification, expiry, role checks

## 4. Phoenix Auction Engine

- [x] 4.1 Create `Auction.Server` GenServer — holds auction state, processes bids
- [x] 4.2 Implement state machine transitions: draft → scheduled → active → closing → closed → settled
- [x] 4.3 Implement timed auction logic with countdown and anti-snipe (2min extension on bid in final 30s)
- [x] 4.4 Implement live drop logic with inventory count and FIFO queue
- [x] 4.5 Implement open bidding logic with manual close by artist
- [x] 4.6 Implement fixed price instant purchase
- [x] 4.7 Create `AuctionChannel` — WebSocket channel for bid streaming, state updates
- [x] 4.8 Implement bid validation (minimum increment, auction active, authenticated user)
- [x] 4.9 Implement `Phoenix.PubSub` broadcasting for real-time updates to all watchers
- [x] 4.10 Create REST API endpoints for auction CRUD (create, list, get, update status)
- [x] 4.11 Implement DB persistence — periodic state save + save on every bid
- [x] 4.12 Implement GenServer rehydration from DB on process restart
- [x] 4.13 Write ExUnit tests: state machine, bid processing, anti-snipe, drop queue, channel broadcasts

## 5. Artist Management (Rails)

- [x] 5.1 Create Artist model with validations and Stripe Connect status
- [x] 5.2 Create Artwork model with metadata fields and auction mode selection
- [x] 5.3 Create ArtworkImage model for multi-image support
- [x] 5.4 Create REST API: `POST/GET/PATCH /api/artists` (CRUD)
- [x] 5.5 Create REST API: `POST/GET/PATCH /api/artworks` (CRUD with image upload)
- [x] 5.6 Create artist dashboard API: active listings, ongoing auctions, sales history, revenue
- [x] 5.7 Image upload handling: accept JPG/PNG, generate WebP + responsive sizes (ActiveStorage + ImageProcessing)
- [x] 5.8 Write model and API tests

## 6. Color Extraction Pipeline (Rails)

- [x] 6.1 Add `mini_magick` and CIELAB color math dependencies
- [x] 6.2 Implement RGB → CIELAB conversion (D65 illuminant)
- [x] 6.3 Implement K-means++ clustering (k=32) on CIELAB values
- [x] 6.4 Create `ColorExtractionJob` (Solid Queue) — triggered on image upload
- [x] 6.5 Store results in `artwork_colors` table with hex, L/a/b, coverage %, sort order
- [x] 6.6 Create API endpoint: `GET /api/artworks/:id/colors`
- [x] 6.7 Write tests: extraction accuracy, CIELAB conversion, 32-color output, job processing

## 7. Payment Processing (Rails)

- [x] 7.1 Add `stripe` gem and configure Stripe Connect
- [x] 7.2 Create Stripe Connect onboarding flow for artists (`POST /api/stripe/onboard`)
- [x] 7.3 Implement buyer checkout: create PaymentIntent with escrow metadata
- [x] 7.4 Implement escrow hold logic: capture on auction win, hold until confirmation
- [x] 7.5 Implement artist payout: transfer to connected account on shipment confirmation (or 7-day auto-release)
- [x] 7.6 Create webhook handler for Stripe events (payment succeeded, failed, disputed)
- [x] 7.7 Create payment history API: `GET /api/payments` (buyer and artist views)
- [x] 7.8 Write integration tests with Stripe test mode

## 8. Design Token System + Storybook

- [x] 8.1 Create `packages/ui/src/tokens/base.css` — all CSS custom properties (color, spacing, typography, animation)
- [x] 8.2 Create typography scale (1.25 ratio, system font stack, line-height 1.6+)
- [x] 8.3 Create spacing scale (0.5rem base unit)
- [x] 8.4 Create animation tokens (durations, easings, GPU-only transforms)
- [x] 8.5 Configure Storybook with `@storybook/react-vite`
- [x] 8.6 Create token documentation story (renders all tokens visually)
- [x] 8.7 Create white-label theme override mechanism (CSS file swap)
- [x] 8.8 Verify token-only styling — no hardcoded values in components

## 9. React Components (Vite PWA)

- [x] 9.1 Set up Vite project with TypeScript, PWA plugin, CSS modules, `@chenglou/pretext`
- [x] 9.2 Create headless primitives layer (Button, Input, Dialog) using Radix
- [x] 9.3 Create `GalleryGrid` component — responsive CSS Grid, artwork cards
- [x] 9.4 Create `ArtworkCard` component — image (with Boneyard skeleton), title, artist, price, status
- [x] 9.5 Create `ArtworkDetail` view — full artwork info, color palette strip, auction controls
- [x] 9.6 Create `AuctionRoom` component — current bid, bid input, countdown, bid history feed
- [x] 9.7 Create `ColorPalette` component — 32-color horizontal strip, proportional widths
- [x] 9.8 Create `ArtistPage` view — profile, listed works, past sales
- [x] 9.9 Create `useWebSocket` hook — Phoenix Channel connection, reconnect logic
- [x] 9.10 Create `useAuction` hook — auction state, bid submission, real-time updates
- [x] 9.11 Create `useBid` hook — bid form state, validation, submission
- [x] 9.12 Create API client lib — Rails REST client + Phoenix WebSocket client
- [x] 9.13 Implement View Transitions API for page navigation
- [x] 9.14 Implement native CSS animations (image fade-in, bid update, page transition)
- [x] 9.15 Integrate Pretext (`@chenglou/pretext`) for zero-DOM-reflow text measurement in gallery cards, bid feeds, and masonry layout
- [x] 9.16 Implement mobile-first responsive CSS — base styles target 320px+, `min-width` breakpoints at 640/768/1024/1280px, 44px minimum touch targets, 16px minimum font size
- [x] 9.17 Configure service worker for PWA (offline gallery, push notifications stub)
- [x] 9.18 Write Storybook stories for every component
- [x] 9.19 Integrate Boneyard skeleton loading for image-heavy views

## 10. Testing Infrastructure

- [x] 10.1 Configure Playwright with POM pattern — create page objects for Gallery, ArtworkDetail, AuctionRoom, ArtistPage
- [x] 10.2 Write Playwright E2E: buyer browses gallery, views artwork, places bid
- [x] 10.3 Write Playwright E2E: artist creates listing, selects auction mode, listing goes live
- [x] 10.4 Write Playwright E2E: timed auction lifecycle (create → bid → close → settle)
- [x] 10.5 Write Playwright E2E: payment flow (bid → win → checkout → payout)
- [x] 10.6 Configure Cypress component testing for React components
- [x] 10.7 Write Cypress tests: GalleryGrid, AuctionRoom, BidForm, ColorPalette
- [x] 10.8 Configure Chromatic for Storybook visual regression
- [x] 10.9 Configure semantic-release with conventional commits
- [x] 10.10 Create GitHub Actions CI: lint → type-check → unit test → component test → E2E → visual regression
- [x] 10.11 Verify full CI pipeline passes on a clean PR

## 11. Deploy Configuration

- [x] 11.1 Create `services/phoenix/Dockerfile` (multi-stage Elixir release build)
- [x] 11.2 Create `services/rails/Dockerfile` (multi-stage Ruby build)
- [x] 11.3 Create Railway service configs (Procfile or railway.toml) for both services
- [x] 11.4 Configure environment variables: shared DB URL, shared auth secret, Stripe keys, Redis URL
- [x] 11.5 Configure React PWA static build output — served from Rails or separate Railway static service
- [x] 11.6 Verify Railway deploy: both services boot, connect to shared Postgres, health checks pass

## 12. Image Asset Organization

- [x] 12.1 Remove duplicate " 2.JPG" files (verify byte-identical first)
- [x] 12.2 Rename UUID images to numbered descriptive names (01-skull-crown.jpg, etc.)
- [x] 12.3 Create ASSETS.md index with dimensions, sizes, descriptions, original filenames
- [x] 12.4 Run color extraction on all 5 artworks as seed data
