# Technology Stack

White-label live auction platform. Three services, one database, real-time bidding over WebSockets.

---

## Architecture Overview

```
                          +------------------+
                          |   React (Vite)   |
                          |    TypeScript     |
                          |   PWA + SW + RT   |
                          +--------+---------+
                                   |
                      HTTPS / WSS  |
                 +-----------------+-----------------+
                 |                                   |
        +--------v---------+              +----------v----------+
        |   Ruby on Rails  |              |   Phoenix (Elixir)  |
        |   Application    |              |   Real-time Engine  |
        |   Layer          |              |                     |
        |                  |              |   Channels (WS)     |
        |  Auth, Payments  |    Redis     |   LiveView (SSR)    |
        |  Artists, CRUD   +<------------>+   GenServer (FSM)   |
        |  Admin, Stripe   |   pub/sub    |   Oban (jobs)       |
        |  Solid Queue     |              |                     |
        +--------+---------+              +----------+----------+
                 |                                   |
                 |         +---------------+         |
                 +-------->+  PostgreSQL   +<--------+
                           |  (shared)     |
                           +---------------+
```

---

## Service Breakdown

### Real-time Engine -- Phoenix (Elixir)

| Component            | Purpose                                      |
|----------------------|----------------------------------------------|
| Phoenix Channels     | WebSocket transport for live bidding           |
| LiveView             | Server-rendered real-time UI updates           |
| GenServer            | Auction state machine (per-auction process)    |
| Oban                 | Background job processing (notifications, etc) |
| BEAM VM              | Fault tolerance, lightweight concurrency       |

The BEAM VM runs one process per auction. Each GenServer holds authoritative auction state:
bid history, current price, countdown timers, lot transitions. Crashes are isolated --
a failing auction process does not affect other running auctions.

### Application Layer -- Ruby on Rails 8

| Component            | Purpose                                      |
|----------------------|----------------------------------------------|
| ActiveRecord         | ORM over shared PostgreSQL                    |
| Magic Link Auth      | Custom passwordless auth (no Devise)           |
| Stripe Connect       | Marketplace payments with escrow pattern       |
| Solid Queue          | Background jobs (emails, webhooks, sync)       |
| Admin Dashboard      | Internal tooling, dogfooded by the team        |

Rails owns the transactional core: user accounts, artist profiles, artwork catalog,
payment processing. Stripe Connect handles multi-party payouts with funds held in escrow
until auction settlement completes.

### Frontend -- React (Vite)

| Component                | Purpose                                  |
|--------------------------|------------------------------------------|
| TypeScript               | Type safety across the entire frontend    |
| PWA + Service Worker     | Offline shell, push notifications          |
| CSS Custom Properties    | Design tokens, theme switching             |
| Storybook                | Component library and documentation        |
| Radix (Headless UI)      | Accessible primitives, unstyled            |
| Boneyard Skeletons       | Skeleton loading states                    |
| View Transitions API     | Native CSS page transitions                |
| GPU-accelerated CSS      | `transform`, `opacity`, `will-change`      |

No CSS framework. Vanilla CSS only. Design tokens defined as custom properties and
managed through Style Dictionary. All animations use native CSS -- no JavaScript
animation libraries. View Transitions API for page-level transitions.

---

## Database Schema Ownership

Single PostgreSQL instance. Strict ownership boundaries.

```
+------------------------------------------------------------------+
|                        PostgreSQL                                 |
|                                                                   |
|  +---------------------------+  +------------------------------+ |
|  |     Rails-owned           |  |     Phoenix-owned            | |
|  |                           |  |                              | |
|  |  artists                  |  |  auctions                   | |
|  |  artworks                 |  |  bids                       | |
|  |  users                    |  |  auction_events             | |
|  |  payments                 |  |  watchers                   | |
|  |  artwork_colors           |  |                              | |
|  +---------------------------+  +------------------------------+ |
|                                                                   |
|  Rule: each service writes ONLY to its own tables.               |
|  Cross-service access is read-only.                               |
+------------------------------------------------------------------+
```

| Table           | Owner   | Read Access | Description                          |
|-----------------|---------|-------------|--------------------------------------|
| `artists`       | Rails   | Phoenix     | Artist profiles and metadata          |
| `artworks`      | Rails   | Phoenix     | Artwork catalog, dimensions, media    |
| `users`         | Rails   | Phoenix     | Accounts, auth tokens, preferences    |
| `payments`      | Rails   | --          | Stripe transactions, escrow records   |
| `artwork_colors`| Rails   | Phoenix     | Extracted color palettes per artwork   |
| `auctions`      | Phoenix | Rails       | Auction config, schedule, status       |
| `bids`          | Phoenix | Rails       | Bid history, amounts, timestamps       |
| `auction_events`| Phoenix | Rails       | State transitions, lot changes         |
| `watchers`      | Phoenix | Rails       | Users watching specific auctions       |

---

## Dependency Matrix

What talks to what, and how.

```
              Rails    Phoenix    React    PostgreSQL    Redis    Stripe
Rails           --     pub/sub    JSON       r/w        pub      API
Phoenix      pub/sub     --       WS         r/w        sub       --
React         HTTP       WS        --         --         --       --
PostgreSQL     --        --        --         --         --       --
Redis          --        --        --         --         --       --
Stripe       webhook     --        --         --         --       --
```

### Protocols

| From       | To         | Protocol             | Purpose                            |
|------------|------------|----------------------|------------------------------------|
| React      | Rails      | HTTPS (REST/JSON)    | CRUD, auth, payments                |
| React      | Phoenix    | WSS (Channels)       | Live bidding, real-time updates     |
| Rails      | Phoenix    | Redis pub/sub        | Auction lifecycle events             |
| Phoenix    | Rails      | Redis pub/sub        | Bid confirmations, settlement        |
| Rails      | PostgreSQL | ActiveRecord (r/w)   | Application data                     |
| Phoenix    | PostgreSQL | Ecto (r/w)           | Auction data                         |
| Rails      | Stripe     | Stripe Connect API   | Payments, payouts, escrow            |
| Stripe     | Rails      | Webhooks (HTTPS)     | Payment confirmations, disputes      |

---

## Infrastructure

| Layer        | Tool                | Purpose                              |
|--------------|---------------------|--------------------------------------|
| Deploy       | Railway             | Production hosting (all services)     |
| Local Dev    | Docker Compose      | Multi-service local environment       |
| Message Bus  | Redis               | Pub/sub between Rails and Phoenix     |
| CI/CD        | GitHub Actions      | Build, test, deploy pipeline          |
| Versioning   | Semantic Release    | Automated version bumps from commits  |

### Deployment Topology (Railway)

```
Railway Project
  |
  +-- rails-app         (web + Solid Queue worker)
  +-- phoenix-app       (web + Oban worker)
  +-- react-app         (static build, served via CDN)
  +-- postgresql         (shared, managed)
  +-- redis              (shared, managed)
```

---

## Testing Strategy

| Layer              | Tool                  | Scope                              |
|--------------------|-----------------------|------------------------------------|
| E2E                | Playwright            | Full user flows, Page Object Model  |
| Component          | Cypress               | Isolated React component tests      |
| Visual Regression  | Chromatic (Storybook) | Screenshot diffing across builds    |
| Unit (Rails)       | Minitest / RSpec      | Models, services, controllers       |
| Unit (Phoenix)     | ExUnit                | Contexts, channels, GenServers      |

Playwright tests use the Page Object Model pattern. Each page gets a class that
encapsulates selectors and actions, keeping test logic separate from DOM structure.

---

## Design Tooling

| Tool               | Purpose                                          |
|--------------------|--------------------------------------------------|
| Figma MCP          | SVG and vector asset iteration                    |
| Style Dictionary   | Design tokens (colors, spacing, type) to CSS vars |
| K-means++ (CIELAB) | Color extraction -- 32 colors per artwork          |

### Color Extraction Pipeline

```
Artwork Image
    |
    v
Convert to CIELAB color space
    |
    v
K-means++ clustering (k=32)
    |
    v
32 dominant colors
    |
    v
Store in artwork_colors table
    |
    v
Drive per-artwork theming (CSS custom properties)
```

CIELAB is perceptually uniform -- equal distances in the color space correspond to
equal perceived differences. K-means++ improves centroid initialization over
standard K-means, producing more stable and representative color clusters.

---

## Typography

```
font-family:
  system-ui,
  -apple-system,
  BlinkMacSystemFont,
  "Segoe UI",
  Roboto,
  sans-serif;
```

| Property        | Value        | Rationale                              |
|-----------------|--------------|----------------------------------------|
| `line-height`   | 1.6+         | Generous vertical rhythm for readability|
| `letter-spacing`| 0.01-0.02em  | Subtle openness, especially at small sizes|
| Whitespace      | Generous     | Content-first layout, room to breathe   |

System font stack as primary. Custom typeface consideration in the MoMA Sans class --
geometric, clean, gallery-appropriate. Loaded via `font-display: swap` to avoid
layout shift.

---

## Key Technical Decisions

| Decision                            | Rationale                                              |
|-------------------------------------|--------------------------------------------------------|
| Two backends (Rails + Phoenix)      | Rails for CRUD/payments, Phoenix for real-time/concurrency |
| Shared PostgreSQL                   | Single source of truth, no data sync complexity         |
| Redis pub/sub (not HTTP)            | Fire-and-forget event bus, decoupled services           |
| GenServer per auction               | Isolated state, crash recovery, no shared mutable state |
| No CSS framework                    | Full control over design tokens and theming             |
| Magic link auth (no Devise)         | Simpler UX, fewer dependencies, mobile-friendly         |
| Stripe Connect escrow               | Funds held until auction settlement, trust and compliance|
| PWA over native app                 | Single codebase, instant updates, no app store friction  |
| Vanilla CSS animations              | GPU-accelerated, no JS overhead, View Transitions API   |
| CIELAB color extraction             | Perceptually accurate palette for per-artwork theming    |

---

## Version Requirements

| Dependency  | Version   |
|-------------|-----------|
| Elixir      | >= 1.16   |
| Erlang/OTP  | >= 26     |
| Ruby        | >= 3.3    |
| Rails       | 8.x       |
| Node.js     | >= 20 LTS |
| PostgreSQL  | >= 16     |
| Redis       | >= 7      |
