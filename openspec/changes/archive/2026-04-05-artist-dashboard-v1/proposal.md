## Why

Artists currently have no self-service interface for managing their presence on the platform. The Rails API endpoints exist (CRUD for artists, artworks, dashboard stats, Stripe onboarding) but there is zero frontend for artists to create listings, manage their auction lifecycle, view sales data, or track payouts. Without this, the platform requires manual admin intervention for every artist action — blocking the path to the autonomous artist experience that is the core business differentiator.

## What Changes

- **Artist Dashboard view** — authenticated React view showing active listings count, ongoing auctions, lifetime revenue, sales history (paginated), and pending Stripe payouts
- **Artwork creation flow** — multi-step form for artists to create listings: metadata entry (title, medium, year, dimensions, price), image upload with preview, auction mode selector with mode-specific configuration, and draft→publish lifecycle
- **Artwork management** — list of artist's own artworks with status filters (draft/listed/sold/archived), inline edit, and status transitions (publish draft, archive listing)
- **Sales analytics** — revenue summary with completed transactions, sortable sales table, and per-artwork performance
- **Enhanced API endpoints** — artwork status transitions (publish, archive), artist-scoped artwork listing with drafts, dashboard real-time auction count via Phoenix WebSocket
- **Artist profile editing** — form for artists to update their bio, nationality, and profile image from the dashboard

## Capabilities

### New Capabilities

- `artist-dashboard-ui`: React views for the artist self-service dashboard — stats overview, artwork management, sales history, profile editing, and artwork creation flow

### Modified Capabilities

- `artist-management`: Add artwork lifecycle transitions (draft→listed, listed→archived), artist-scoped artwork index including drafts, and Stripe payout summary endpoint
- `storefront-ui`: Add authenticated artist routes (/dashboard, /dashboard/artworks/new, /dashboard/artworks/:id/edit), navigation for logged-in artists, and route guards

## Impact

- **React app** (`packages/ui/`): New views, components, routes, and hooks for the artist dashboard
- **Rails API** (`services/rails/`): Enhanced artworks controller with lifecycle actions, new dashboard sub-endpoints
- **Phoenix** (`services/phoenix/`): Artist dashboard WebSocket topic for real-time auction count updates
- **E2E tests** (`e2e/`): New Playwright tests for artist dashboard flows
- **Component tests**: Cypress tests for new dashboard components
