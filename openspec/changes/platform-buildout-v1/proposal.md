## Why

The auction-template is a white-label platform, but it can't be called "white-label" until at least one artist ships on it end-to-end. MillerScottie (MLSC Studio) is the flagship client — the proof that the template works. Right now the gallery renders with mock data, but the dashboard shows empty states, admin pages error without Rails, the auction room has no standalone page, there's no `/artists` index, and zero payment UI exists despite a fully-implemented Stripe backend. We need to finish every page with real MillerScottie content (30 paintings from mlscstudio.com, artist bio, pricing) so the platform is launchable.

## What Changes

- **Focused auction page** at `/auctions/:id` — single artwork + bidding controls, Supreme drop-style. Supports all 4 auction modes (timed, live drop, open bidding, fixed price) in one unified layout.
- **Mock data upgrade** — replace generic mock data with real MillerScottie content: 30 paintings (images from Cargo CDN), artist bio ("Art, Feelings, More."), realistic pricing. This data also serves as the seed data template for any new white-label deployment.
- **Dashboard buildout** — all 5 dashboard pages (Overview, Artworks, Create, Edit, Profile) render with mock data when the backend is offline. Functional forms, realistic stats, navigable without Rails.
- **Admin buildout** — all 6 admin pages (Overview, Artists, Artworks, Auctions, Users, ThemeSettings) render with mock data. Tables populated, stats shown, actions wired to mock handlers.
- **Payment UI** — Stripe Connect onboarding button in artist dashboard, checkout flow for buyers on auction/fixed-price pages, payment history in dashboard. Connects to the existing Rails Stripe backend.
- **Missing pages** — `/artists` index page (grid of all artists), login/auth page (magic link flow), `/artists/:slug` improvements.
- **Layout alignment pass** — ensure all 1px borders align across nav, grid, cards, sidebars, and content areas. Every page should feel like one continuous system.
- **Repository strategy** — establish how `mlsc-studio` (the MillerScottie-specific deployment) relates to `auction-template` (the white-label engine). Config-driven customization, not forks.

## Capabilities

### New Capabilities

- `auction-page`: Focused single-auction page at `/auctions/:id` with artwork image, bidding controls, bid history, and auction status. Supports timed, drop, open-bidding, and fixed-price modes in one unified layout.
- `mock-data-layer`: Comprehensive mock data system using real MillerScottie content (30 paintings, artist profile, auction history, admin stats). Falls back gracefully when backend is offline. Serves as seed data template for white-label deployments.
- `payment-ui`: Stripe Connect onboarding in artist dashboard, buyer checkout flow (PaymentIntent → escrow → release), payment history page, payout status display. Consumes existing Rails Stripe endpoints.
- `auth-ui`: Magic link login page, email input → verification flow, session state management. Connects to existing Rails `/auth/*` endpoints.
- `artists-index`: Grid page at `/artists` listing all artists with their artwork counts and profile images. Reuses GalleryGrid layout patterns.
- `deployment-config`: Configuration system for white-label deployments — artist name, logo, accent color, CDN paths, feature flags. Drives the separation between `auction-template` (engine) and `mlsc-studio` (instance).

### Modified Capabilities

- `storefront-ui`: Dashboard and admin pages gain mock data fallbacks, layout alignment corrections, and functional form states. All pages must render without backend.
- `artist-dashboard-ui`: Dashboard gains Stripe Connect onboarding section, payment history tab, and mock data for all stat cards and artwork lists.
- `design-system`: Layout alignment pass — all borders, grid gaps, and spacing must align across components. Verify 1px border continuity from nav through content to footer.

## Impact

- **Frontend (`packages/ui`)**: New pages (auction, artists index, login, payment), mock data expansion in `lib/mock.ts`, layout CSS corrections across all views, new Stripe Elements integration
- **Backend (`services/rails`)**: No structural changes — existing Stripe endpoints consumed as-is. May need CORS configuration for dev mode.
- **New config system**: `config/site.json` or similar for white-label deployment settings (artist name, branding, feature flags)
- **Dependencies**: `@stripe/stripe-js` + `@stripe/react-stripe-js` added to frontend
- **Testing**: New Playwright tests for auction page, auth flow, payment flow. Existing tests updated for new mock data.
- **New repo**: `mlsc-studio` created as a deployment wrapper around `auction-template` — contains only config, content overrides, and deployment scripts.
