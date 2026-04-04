## Context

Greenfield white-label auction platform for artist collectives. No existing codebase — the repo contains only CREATE.md (requirements brief) and 5 artwork images. The platform replaces Shopify entirely, giving artists 100% revenue minus Stripe's 2.9% + 30¢ per transaction.

Target: ~15 artists initially (teenage painters, neo-expressionist oil work). Scale target: Supreme/Palace-level flash-sale reliability (hundreds to thousands of concurrent bidders per drop).

Constraints:
- Railway deployment ($1.73 remaining, 16-day free trial — dev locally first)
- Two-language hybrid (Elixir + Ruby), connected via shared PostgreSQL and REST/gRPC
- React (Vite) PWA as decoupled frontend consuming both services
- Zero vendor lock-in — own every layer

## Goals / Non-Goals

**Goals:**
- Monorepo with three clear services: Phoenix (bidding), Rails (admin/payments), React (UI)
- All four auction modes operational with real-time bid streaming
- Design token system enabling white-label theming per artist/collective
- Full test coverage: E2E (Playwright), component (Cypress), visual (Storybook)
- Foundation docs establishing project identity and development cadence
- Image asset pipeline with automated color extraction

**Non-Goals:**
- Native mobile app (v1 is PWA-only, React Native is Phase 8)
- Multi-tenant SaaS architecture (single deployment per collective for now)
- AI-powered pricing recommendations
- Social features (comments, follows, likes)
- Internationalization (English-only for v1, multi-language is Phase 8)
- SEO optimization (PWA-first, gallery SSG is a future consideration)

## Decisions

### D1: Monorepo structure

```
auction-template/
├── services/
│   ├── phoenix/           # Elixir/Phoenix — auction engine
│   │   ├── lib/
│   │   │   ├── auction/          # Core domain (GenServer state machines)
│   │   │   ├── auction_web/      # Channels, LiveView, REST API
│   │   │   └── auction/repo.ex   # Ecto (read-only Rails tables + own tables)
│   │   ├── config/
│   │   ├── test/
│   │   └── mix.exs
│   │
│   └── rails/             # Ruby on Rails 8 — application layer
│       ├── app/
│       │   ├── models/           # ActiveRecord (owns migrations)
│       │   ├── controllers/      # API + admin
│       │   ├── services/         # Stripe, email, color extraction
│       │   └── views/            # Admin dashboard (Hotwire)
│       ├── db/
│       │   └── migrate/          # ALL migrations live here
│       ├── config/
│       ├── test/
│       └── Gemfile
│
├── packages/
│   └── ui/                # React (Vite) — buyer-facing PWA
│       ├── src/
│       │   ├── tokens/           # CSS custom properties
│       │   ├── primitives/       # Headless components (Radix-based)
│       │   ├── components/       # Styled auction UI
│       │   ├── hooks/            # useAuction, useBid, useWebSocket
│       │   ├── views/            # Page-level compositions
│       │   └── lib/              # API clients (Rails REST + Phoenix WS)
│       ├── .storybook/
│       ├── cypress/
│       └── vite.config.ts
│
├── e2e/                   # Playwright E2E tests
│   ├── pages/                    # Page Object Models
│   ├── fixtures/
│   └── playwright.config.ts
│
├── docker-compose.yml     # Local dev: all services + Postgres + Redis
├── auction-items-images/  # Source artwork (numbered, organized)
├── openspec/              # Specifications
└── docs/                  # Foundation docs
```

**Why monorepo over multi-repo:** Single git history, atomic cross-service changes, shared Docker Compose, one CI pipeline. At this scale (2 backend services + 1 frontend), monorepo is strictly simpler. Turborepo or similar build orchestration is unnecessary — `make` targets suffice.

**Alternative considered:** Separate repos per service. Rejected because: triples CI config, complicates local dev, makes cross-service schema changes a coordination nightmare.

### D2: Phoenix ↔ Rails communication

```
┌─────────────────────┐
│  React PWA (Vite)   │
│  ├── REST → Rails   │
│  └── WS → Phoenix   │
└──────┬──────┬───────┘
       │      │
   REST│      │WebSocket
       │      │
┌──────▼──┐ ┌─▼──────────┐
│  Rails  │ │  Phoenix    │
│  :3000  │ │  :4000      │
├─────────┤ ├─────────────┤
│         │ │             │
│  R/W    │ │  R/W own    │
│  own    │ │  R/O Rails  │
│  tables │ │  tables     │
└────┬────┘ └──────┬──────┘
     │             │
     └──────┬──────┘
            │
     ┌──────▼──────┐
     │  PostgreSQL  │
     │  (shared)    │
     └─────────────┘
```

- Rails owns ALL database migrations (single source of schema truth)
- Phoenix connects via Ecto with read-only access to Rails tables
- Phoenix owns its own tables (auctions, bids, auction_events, watchers) with migrations managed via Ecto but prefixed `auction_`
- Inter-service calls: Rails → Phoenix via internal REST (auction lifecycle management). Phoenix → Rails: read-only DB access (no HTTP calls needed)
- Redis pub/sub for event broadcasting (auction ended → Rails processes payment)

**Why shared DB over event-driven:** At this scale, shared DB is dramatically simpler. Event-driven adds eventual consistency, message ordering concerns, and a message broker to operate. The clear table ownership convention prevents coupling.

**Alternative considered:** gRPC between services. Rejected for v1 — REST is sufficient and simpler to debug. gRPC can be introduced if latency between services becomes measurable.

### D3: Auction state machine (Phoenix GenServer)

Each active auction gets its own GenServer process. The BEAM VM handles thousands of these trivially.

```
                    ┌─────────┐
                    │  draft  │
                    └────┬────┘
                         │ schedule/activate
                    ┌────▼────┐
              ┌─────┤ active  ├─────┐
              │     └────┬────┘     │
              │          │          │
         bid placed   timer ends   artist closes
              │          │          │
              │     ┌────▼────┐    │
              │     │ closing │◄───┘
              │     └────┬────┘
              │          │ settlement
              │     ┌────▼────┐
              └────►│ closed  │
                    └────┬────┘
                         │ payment confirmed
                    ┌────▼────┐
                    │ settled │
                    └─────────┘
```

- GenServer per auction: holds current state, bid history, connected watchers
- Anti-snipe: if bid arrives within 30s of end time, extend by 2 minutes (configurable)
- Drop mode: GenServer manages inventory count, FIFO queue, instant settlement
- Broadcast: Phoenix.PubSub pushes updates to all channel subscribers

**Why GenServer over DB-only state:** GenServer gives sub-millisecond bid processing without DB round-trips during active bidding. State is periodically persisted to Postgres. On process crash, BEAM supervisor restarts and rehydrates from DB.

### D4: Authentication — shared session

```
User clicks magic link
  → Rails verifies token, creates session
  → Rails sets signed cookie (MessageVerifier with shared secret)
  → React stores cookie (httpOnly, SameSite=Lax)
  → Phoenix reads cookie, verifies signature
  → Phoenix Channel authenticates on connect
```

Shared secret between Rails and Phoenix (environment variable). Rails uses `ActiveSupport::MessageVerifier`, Phoenix uses `:crypto.mac/4` with the same key and algorithm.

**Why magic link over OAuth:** Zero third-party dependency. Simpler UX for art buyers who don't want another Google-connected service. Appropriate for the audience (not a bank — an art gallery).

### D5: Color extraction pipeline

```
Image uploaded (Rails)
  → Background job (Solid Queue)
  → Load image, convert to CIELAB color space
  → K-means++ clustering (k=32)
  → Store: hex, L/a/b values, coverage %, sort order
  → Notify frontend (ActionCable or polling)
```

Library: `color_thief` Ruby gem (wraps K-means) or custom implementation using `mini_magick` + `matrix` gem for CIELAB conversion.

**Why CIELAB over RGB:** CIELAB is perceptually uniform — equal distances in the color space correspond to equal perceived color differences. RGB clustering produces visually skewed results because RGB is not perceptually linear.

### D6: Mobile-first responsive paradigm

All CSS is written mobile-first — base styles target phones (320px+), breakpoints scale up via `min-width`:

```css
/* Mobile-first breakpoints */
:root {
  --bp-sm: 640px;   /* Landscape phones */
  --bp-md: 768px;   /* Tablets */
  --bp-lg: 1024px;  /* Laptops */
  --bp-xl: 1280px;  /* Desktops */
}

/* Base: mobile */
.gallery-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-md);
}

/* Scale up */
@media (min-width: 640px)  { .gallery-grid { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 1024px) { .gallery-grid { grid-template-columns: repeat(3, 1fr); } }
@media (min-width: 1280px) { .gallery-grid { grid-template-columns: repeat(4, 1fr); } }
```

Touch targets: minimum 44x44px (Apple HIG). Bid buttons, navigation, card interactions all meet this minimum. Font sizes never below 16px on mobile (prevents iOS zoom on input focus).

### D6.1: Pretext for text measurement

[Pretext](https://github.com/chenglou/pretext) (`@chenglou/pretext`) is included by default for zero-DOM-reflow text measurement. 15KB, zero dependencies.

```
Artwork card rendering:
  1. Pretext.prepare(title + description, font)
  2. Pretext.layout(prepared, containerWidth)
  3. → exact height without getBoundingClientRect()
  4. → no layout thrashing on scroll
```

Use cases in the auction UI:
- **Gallery grid**: Predict card heights for masonry layout without DOM reflows
- **Bid feed**: Virtual scroll with accurate row heights for real-time bid history
- **Auction room**: Dynamic text sizing for current bid display
- **Mobile perf**: Eliminates the most expensive operation (forced layout) on constrained devices

**Why Pretext over DOM measurement:** On mobile, layout thrashing (read-write-read DOM cycles) is the #1 cause of jank. Pretext eliminates it entirely for text-heavy views, which is every view in a gallery app.

### D7: Design tokens → CSS custom properties

```css
/* tokens/base.css */
:root {
  /* Color */
  --color-surface: #ffffff;
  --color-on-surface: #000000;
  --color-border: #e5e5e5;
  --color-accent: #000000;

  /* Typography */
  --font-family: system-ui, -apple-system, sans-serif;
  --font-size-base: 1rem;       /* 16px — never smaller on mobile */
  --type-scale: 1.25;
  --line-height: 1.6;
  --letter-spacing-heading: 0.05em;

  /* Spacing */
  --space-unit: 0.5rem;

  /* Touch */
  --touch-target-min: 44px;     /* Apple HIG minimum */

  /* Breakpoints */
  --bp-sm: 640px;
  --bp-md: 768px;
  --bp-lg: 1024px;
  --bp-xl: 1280px;

  /* Animation */
  --duration-fast: 150ms;
  --duration-normal: 300ms;
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
}
```

White-label theming: override `base.css` with `theme-artist.css` that reassigns token values. Zero component code changes needed.

### D8: Testing pyramid

| Layer | Tool | Scope | Count Target (v1) |
|-------|------|-------|--------------------|
| Unit | ExUnit (Phoenix), Minitest (Rails), Vitest (React) | Functions, modules | ~200 |
| Component | Cypress Component Testing | React components in isolation | ~50 |
| Integration | RSpec (Rails), ExUnit (Phoenix) | API endpoints, DB queries | ~100 |
| E2E | Playwright (POM) | Full user flows across all services | ~30 |
| Visual | Chromatic (Storybook) | Screenshot diff per component | All stories |

### D9: Deployment topology (Railway)

```
Railway Project
├── Phoenix service (Dockerfile, PORT=4000)
├── Rails service (Dockerfile, PORT=3000)
├── PostgreSQL (managed)
├── Redis (managed)
└── React PWA (static build → CDN or same Rails service)
```

Local dev: `docker-compose up` runs all services. Railway: separate services with internal networking. React PWA can be served as static files from Rails (single service to save Railway resources during trial).

## Risks / Trade-offs

| Risk | Impact | Mitigation |
|------|--------|------------|
| Two-language complexity | Higher onboarding cost, split mental model | Clear ownership boundaries. Rails devs never touch Elixir and vice versa. Shared DB is the only integration point. |
| Railway trial exhaustion ($1.73, 16 days) | Cannot deploy | Develop entirely locally via Docker Compose. Deploy only when demo-ready. Consider Fly.io free tier as backup. |
| GenServer state loss on deploy | Active auctions interrupted | Persist state to DB on every bid. Rehydrate on process start. Use rolling deploys. |
| Shared DB coupling | Schema changes require coordination | Rails owns ALL migrations. Phoenix Ecto schemas are read-only views of Rails tables. Convention enforced by CI check. |
| Flash-sale traffic spikes | Service degradation during drops | Phoenix handles this natively (BEAM). Rate limiting on bid submissions. Queue-based drops with backpressure. |
| Magic link email deliverability | Users can't log in | Use transactional email service (Postmark/Resend). Fallback: show token in dev mode. |

## Open Questions

1. **Email provider**: Postmark vs Resend vs SendGrid for magic link delivery?
2. **Image hosting**: Railway ephemeral storage won't work. Need S3-compatible object storage (Cloudflare R2 is free egress). Decision needed before image upload implementation.
3. **Platform fee**: Default 0% — but should there be a configurable platform fee for sustainability? Deferred to artist collective governance.
4. **Search**: Full-text search for artworks — Postgres `tsvector` sufficient for v1 or need Meilisearch/Typesense?
