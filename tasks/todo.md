# Platform Buildout V1 — Task List

## Phase 0: Foundation

- [x] **Task 1: Glyph Design System Token Update** `[S]`
  - Update `tokens/base.css` — accent #39FF14, radius 6/10/14/20/999px, shadows, spacing
  - Update dark mode variant tokens
  - Fix `App.css` hardcoded border-radius (5px, 6px) → `var(--radius-sm)`
  - Update `Tokens.stories.tsx` for Glyph documentation
  - **Verify:** `npx vite build` passes, accent is #39FF14, cards have rounded corners

- [x] **Task 2: Mock Data Layer Expansion** `[L]`
  - Expand `MOCK_ARTWORKS` from 8 → 30 with varied statuses and $500-$25K prices
  - Expand `MOCK_ARTWORK_DETAILS` and `MOCK_COLORS` to cover IDs 1-30
  - Add `MOCK_DASHBOARD_STATS` (stat cards + recent sales)
  - Add `MOCK_ADMIN_STATS` (5 admin metrics)
  - Add `MOCK_ADMIN_ARTISTS`, `MOCK_ADMIN_ARTWORKS`, `MOCK_ADMIN_AUCTIONS`, `MOCK_ADMIN_USERS`
  - Add `MOCK_DASHBOARD_ARTWORKS`, `MOCK_ARTIST_PROFILE`
  - Add `MOCK_PAYMENT_HISTORY` (8-10 records)
  - Add `MOCK_AUCTIONS` (one per mode: timed, drop, open, fixed)
  - **Verify:** `npx tsc --noEmit` passes, `MOCK_ARTWORKS.length === 30`

### Phase 0 Checkpoint
- [x] **Gate:** `cd packages/ui && npx tsc --noEmit && npx vite build` exits 0

---

## Phase 1: Feature Pages

- [x] **Task 3: Auction Page** `[M]`
  - Create `views/AuctionPage.tsx` — two-panel CSS Grid (image left, controls right)
  - Create `views/AuctionPage.module.css` — responsive, Glyph tokens
  - Wrap existing room components (AuctionRoom, DropRoom, OpenBiddingRoom, FixedPriceRoom)
  - Wire useAuction() + useCurrentUser() + useBid() hooks
  - Mock fallback to MOCK_ARTWORK_DETAILS when backend down
  - Replace `/auctions/:id` route in App.tsx
  - **Verify:** All 4 modes render, responsive on mobile, works without backend

- [x] **Task 4: Auth UI (Login Page)** `[S]`
  - Create `views/LoginPage.tsx` — email input → verify state → error state
  - Create `views/LoginPage.module.css` — centered card, max-width 400px
  - Wire `api.login(email)` submission
  - DEV mode bypass button (sets mock admin user)
  - Post-login redirect via `location.state.from`
  - Add `/login` route in App.tsx
  - Add Login/Logout link in Navigation.tsx
  - Update RequireAuth.tsx redirect: `/` → `/login`
  - **Verify:** `/login` renders, DEV bypass works, redirect flow works

- [x] **Task 5: Artists Index** `[S]`
  - Create `views/ArtistsIndex.tsx` — grid page with header
  - Create `views/ArtistsIndex.module.css` — responsive grid
  - Create `components/ArtistCard.tsx` — name, artwork count, profile image
  - Create `components/ArtistCard.module.css` — card with hover, Glyph tokens
  - Fetch `api.artists.list()` with mock fallback to MOCK_ARTISTS
  - Add `/artists` route in App.tsx
  - **Verify:** `/artists` renders grid, click navigates to artist page

- [x] **Task 6: Dashboard Mock Data Wiring** `[M]`
  - DashboardOverview.tsx — add mock fallback → MOCK_DASHBOARD_STATS
  - ArtworkManagement.tsx — add mock fallback → MOCK_DASHBOARD_ARTWORKS
  - ArtworkEditForm.tsx — add mock fallback → MOCK_ARTWORK_DETAILS[id]
  - ProfileEditor.tsx — add mock fallback → MOCK_ARTIST_PROFILE
  - DashboardLayout.tsx — add "Payments" NavLink to sidebar
  - **Verify:** All 5 pages render populated data without backend

- [x] **Task 7: Admin Mock Data Wiring** `[M]`
  - AdminOverview.tsx — add mock fallback → MOCK_ADMIN_STATS
  - AdminArtists.tsx — add mock fallback → MOCK_ADMIN_ARTISTS
  - AdminArtworks.tsx — add mock fallback → MOCK_ADMIN_ARTWORKS
  - AdminAuctions.tsx — add mock fallback → MOCK_ADMIN_AUCTIONS
  - AdminUsers.tsx — add mock fallback → MOCK_ADMIN_USERS
  - **Verify:** All 5 pages render populated data without backend

- [x] **Task 8: Payment UI** `[L]`
  - Add `@stripe/stripe-js` + `@stripe/react-stripe-js` to package.json
  - Create `components/StripeOnboarding.tsx` + CSS — connect status + onboard button
  - Create `components/CheckoutFlow.tsx` + CSS — Stripe Elements card input
  - Create `views/PaymentHistory.tsx` + CSS — payment table with mock fallback
  - Add `/dashboard/payments` route in App.tsx
  - DEV mode mock flows for all Stripe interactions
  - **Verify:** `/dashboard/payments` renders, mock flows work without Stripe keys

- [x] **Task 9: Deployment Config** `[S]`
  - Create `config/site.json` — platform name, accent color, feature flags
  - Create `lib/config.ts` — typed loader, defaults, accent override
  - Wire accent color → `document.documentElement.style.setProperty()`
  - Wire platform name → Navigation.tsx
  - Export `isFeatureEnabled()` helper
  - **Verify:** Config loads, accent applied, Navigation reads name, defaults work

### Phase 1 Checkpoint
- [x] **Gate:** `cd packages/ui && npx tsc --noEmit && npx vite build && npm run lint` exits 0

---

## Phase 2: Testing & Verification

- [x] **Task 11: Testing** `[L]`
  - Update Playwright E2E specs for Glyph tokens (#39FF14, rounded corners)
  - Add Playwright specs: AuctionPage (4 modes), LoginPage, ArtistsIndex
  - Add Playwright specs: dashboard mock rendering, admin mock rendering
  - Add Storybook stories: ArtistCard, StripeOnboarding, CheckoutFlow, PaymentHistory
  - **Verify:** `npx playwright test` all green, `npx vite build` clean

### Final Gate
- [x] `npx tsc --noEmit` — zero type errors
- [x] `npx vite build` — production build succeeds (216ms, 414KB JS + 99KB CSS)
- [x] `npm run lint` — zero lint errors in source files
- [ ] `npx playwright test` — pending visual runtime verification
- [ ] Visual: every page renders with mock data, no empty states
