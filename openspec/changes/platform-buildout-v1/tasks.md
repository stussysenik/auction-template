## 1. Glyph Design System Token Update

- [x] 1.1 Update `packages/ui/src/tokens/base.css` — accent #39FF14, border #E0E0E0, textSecondary #6B6B6B, surfaceAlt #EBEBEB, radius 6/10/14/20/999px scale, shadows soft/medium/sheet, space-md 0.75rem
- [x] 1.2 Update all CSS modules that hardcode `border-radius: 0` or `box-shadow: none` to use token variables instead
- [x] 1.3 Update Storybook Tokens.stories.tsx to document Glyph tokens
- [x] 1.4 Layout alignment pass — verify 1px border continuity across nav → grid → cards → sidebars on all pages
- [x] 1.5 Update dark mode variant tokens for Glyph

## 2. Mock Data Layer (MillerScottie Content)

- [x] 2.1 Expand `lib/mock.ts` with all 30 MillerScottie paintings (CDN URLs, titles, prices $500-$25K)
- [x] 2.2 Add mock artist profile (bio: "Art, Feelings, More.", nationality, social links)
- [x] 2.3 Add mock dashboard stats (total sales, active auctions, total artworks, revenue)
- [x] 2.4 Add mock admin stats (total artists, artworks, auctions, revenue, users)
- [x] 2.5 Add mock auction data (one of each mode: timed, drop, open, fixed)
- [x] 2.6 Add mock payment/transaction history
- [x] 2.7 Add mock user list for admin
- [x] 2.8 Wire mock fallback into all dashboard page hooks
- [x] 2.9 Wire mock fallback into all admin page hooks

## 3. Auction Page

- [x] 3.1 Create `/auctions/:id` route in App.tsx
- [x] 3.2 Create AuctionPage view — two-panel layout (artwork left, controls right)
- [x] 3.3 Create AuctionPage.module.css with Glyph tokens
- [x] 3.4 Integrate existing auction room components as controls panel content (mode-switching)
- [x] 3.5 Add auction status states (upcoming, active, ended, sold)
- [x] 3.6 Add mock auction data fallback
- [x] 3.7 Add bid history display component

## 4. Auth UI

- [x] 4.1 Create `/login` route in App.tsx
- [x] 4.2 Create LoginPage view — email input + "Send Magic Link" button
- [x] 4.3 Create LoginPage.module.css with Glyph tokens
- [x] 4.4 Add "Check your email" confirmation state
- [x] 4.5 Add error handling (invalid email, rate limit)
- [x] 4.6 Add post-login redirect (remember where user came from)
- [x] 4.7 Update Navigation to show Login/Logout based on auth state
- [x] 4.8 Verify DEV mode bypass still works

## 5. Artists Index Page

- [x] 5.1 Create `/artists` route in App.tsx
- [x] 5.2 Create ArtistsIndex view — grid of artist cards
- [x] 5.3 Create ArtistCard component (name, artwork count, profile image)
- [x] 5.4 Create ArtistsIndex.module.css with Glyph tokens
- [x] 5.5 Add mock fallback with MillerScottie
- [x] 5.6 Fix Navigation `/artists` link to point to new page

## 6. Dashboard Buildout

- [x] 6.1 DashboardOverview — wire mock stats, show Stripe status card
- [x] 6.2 ArtworkManagement — wire mock artwork list, functional filter tabs
- [x] 6.3 ArtworkCreateForm — ensure form renders and validates without backend
- [x] 6.4 ArtworkEditForm — wire mock artwork data for form pre-population
- [x] 6.5 ProfileEditor — wire mock artist profile for form pre-population
- [x] 6.6 Add "Payments" link to dashboard sidebar

## 7. Admin Buildout

- [x] 7.1 AdminOverview — wire mock stats into all 5 stat cards
- [x] 7.2 AdminArtists — wire mock artist list into table, suspend/unsuspend actions
- [x] 7.3 AdminArtworks — wire mock artwork list, filter tabs, force-archive action
- [x] 7.4 AdminAuctions — wire mock auction list with live indicators
- [x] 7.5 AdminUsers — wire mock user list, role change actions

## 8. Payment UI

- [x] 8.1 Add `@stripe/stripe-js` and `@stripe/react-stripe-js` dependencies
- [x] 8.2 Create StripeOnboarding component for artist dashboard
- [x] 8.3 Create CheckoutFlow component with Stripe Elements
- [x] 8.4 Create PaymentHistory component for dashboard payments tab
- [x] 8.5 Create `/dashboard/payments` route
- [x] 8.6 Add mock payment flow for dev mode (simulates success)
- [x] 8.7 Integrate CheckoutFlow into auction page (Buy Now / Complete Purchase)

## 9. Deployment Config

- [x] 9.1 Create `config/site.json` schema and default file
- [x] 9.2 Create config loader (reads site.json at boot, applies to React context)
- [x] 9.3 Wire accent color override from config → CSS custom properties
- [x] 9.4 Wire feature flags (auction modes, payments, puzzle game)
- [x] 9.5 Wire platform name/logo from config → Navigation component

## 10. mlsc-studio Repository Setup

- [ ] 10.1 Clone stussysenik/mlsc-website, restructure as mlsc-studio
- [ ] 10.2 Create config/site.json with MLSC Studio branding
- [ ] 10.3 Create content/ directory with 30 painting metadata files
- [ ] 10.4 Add auction-template as git submodule
- [ ] 10.5 Create docker-compose.yml pointing to auction-template services
- [ ] 10.6 Integrate puzzle game (add as submodule or copy SvelteKit app)
- [ ] 10.7 Create Makefile with dev/build/deploy commands
- [ ] 10.8 README with setup instructions

## 11. Testing

- [ ] 11.1 Update Playwright E2E tests for Glyph tokens (accent, radius, shadows)
- [ ] 11.2 Add Playwright tests for auction page (all 4 modes)
- [ ] 11.3 Add Playwright tests for login flow
- [ ] 11.4 Add Playwright tests for artists index
- [ ] 11.5 Add Playwright tests for dashboard mock data rendering
- [ ] 11.6 Add Playwright tests for admin mock data rendering
- [ ] 11.7 Update Storybook stories for new components
- [ ] 11.8 Verify full app builds cleanly (`npx vite build`)
