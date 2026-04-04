## Why

No existing open-source template gives independent artist collectives a production-grade live auction platform without paying Shopify fees, Saatchi's 30% commission, or locking into a vendor's ecosystem. Artists — especially young ones bootstrapping — need a white-label, self-hostable auction system that handles real-time bidding at Supreme/Palace-level reliability while letting them keep 100% of revenue minus Stripe's 2.9% + 30¢. This is that system: a parametric auction template that works for 1 artist or 15, with progressive autonomy built in.

## What Changes

- Scaffold a greenfield monorepo with three services: Phoenix real-time engine, Rails application layer, React (Vite) PWA frontend
- Establish shared PostgreSQL schema with clear ownership boundaries per service
- Introduce four auction modes: timed, live drop, open bidding, fixed price — artist selects per listing
- Implement magic link authentication (Rails-managed, Phoenix-verified)
- Integrate Stripe Connect for direct artist payouts with escrow pattern
- Build 32-color CIELAB extraction pipeline for artwork metadata
- Create design token system (CSS custom properties) + Storybook component library
- Set up Playwright E2E (POM pattern) + Cypress component testing
- Configure semantic-release for automated versioning
- Establish Figma MCP SVG/vector asset pipeline for design iteration
- Integrate Boneyard skeleton loading for perceived performance
- Organize image assets from UUID filenames to numbered system
- Create foundation docs: README.md, TECHSTACK.md, ROADMAP.md, PROGRESS.md, VISION.md

## Capabilities

### New Capabilities
- `auction-engine`: Real-time bidding state machine in Phoenix — timed auctions (countdown + anti-snipe), live drops (queue + inventory), open bidding (manual close), fixed price (instant purchase). WebSocket channels for live bid streaming.
- `artist-management`: Rails CRUD for artist profiles, artwork listings, metadata (medium, nationality, year), 32-color palette extraction, image asset management. Artist dashboard for self-management.
- `payment-processing`: Stripe Connect integration — buyer checkout, escrow holds, artist payouts, multi-currency support. Rails-managed payment lifecycle.
- `auth-system`: Magic link authentication — email-based passwordless login, session management (Rails cookie shared with Phoenix via signed token), role-based access (buyer/artist/admin).
- `storefront-ui`: React (Vite) PWA — gallery grid, artwork detail, auction room, bid interface, artist pages. Design tokens, Storybook, headless components, Boneyard skeletons, native CSS animations.
- `color-extraction`: CIELAB K-means++ pipeline for extracting 32 dominant colors from artwork images. Stored as artwork metadata, surfaced in UI as palette visualization.
- `design-system`: CSS custom properties token system, Storybook component library, Figma MCP vector/SVG pipeline. MOMA-clean, B&W, typography-first, white-label identity.
- `testing-infrastructure`: Playwright E2E with Page Object Model, Cypress component tests, Storybook visual regression, semantic-release CI/CD pipeline.

### Modified Capabilities
(None — greenfield project)

## Impact

- **New repos/services**: 3 services in monorepo (Phoenix, Rails, React)
- **Database**: PostgreSQL with Rails-owned tables (artists, artworks, users, payments, artwork_colors) and Phoenix-owned tables (auctions, bids, auction_events, watchers)
- **External dependencies**: Stripe Connect API, Railway (deploy), Redis (pub/sub between services)
- **CI/CD**: GitHub Actions — semantic-release, Playwright, Cypress, Storybook Chromatic
- **Infrastructure**: Railway (Phoenix + Rails + Postgres), Docker Compose for local dev
- **Asset pipeline**: Image renaming (UUID → numbered), Figma MCP SVG generation
