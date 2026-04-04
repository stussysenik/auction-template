# auction-template

White-label live auction platform for artist collectives. Own the stack, keep the revenue.

## What is this?

A production-grade auction system that replaces Shopify, Saatchi, and every other platform that takes a cut. Artists keep 100% of revenue minus Stripe's 2.9% + 30¢. No monthly fees. No platform tax.

Built for flash-sale reliability — the kind of traffic that Supreme and Palace generate — but for independent artists selling original work.

```
┌─────────────────────────────────────────────────────────┐
│                     React PWA (Vite)                    │
│  Gallery · Auction Room · Artist Pages · Design System  │
├──────────────────────┬──────────────────────────────────┤
│      REST API        │         WebSocket                │
├──────────────────────┼──────────────────────────────────┤
│    Rails 8           │       Phoenix (Elixir)           │
│    ├── Admin         │       ├── Bid Engine             │
│    ├── Artist CRUD   │       ├── Auction State Machine  │
│    ├── Payments      │       ├── Live Channels          │
│    └── Auth          │       └── Drop Queue             │
├──────────────────────┴──────────────────────────────────┤
│                   PostgreSQL (shared)                    │
└─────────────────────────────────────────────────────────┘
```

## Auction Modes

| Mode | Mechanic | Use Case |
|------|----------|----------|
| **Timed** | Countdown clock, highest bid wins, anti-snipe extension | Traditional auction |
| **Live Drop** | First-come-first-served, inventory-based, queue system | Supreme/Palace-style releases |
| **Open Bidding** | No deadline, artist closes manually | Gallery silent auction |
| **Fixed Price** | Instant purchase at set price | Direct sales |

## Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Real-time engine | Phoenix (Elixir) | BEAM VM handles 100K+ concurrent connections. Bidding requires sub-millisecond state management. |
| Application | Ruby on Rails 8 | Convention over configuration. Admin tools, payments, CRUD in hours not days. |
| Frontend | React (Vite) | Portable components, Storybook design system, PWA. Zero framework lock-in. |
| Database | PostgreSQL | Shared instance, clear ownership per service. Rails owns migrations. |
| Payments | Stripe Connect | Direct artist payouts. Escrow pattern. Multi-currency. |
| Auth | Magic link | Passwordless. No OAuth dependency. Gallery-appropriate UX. |
| Deploy | Railway | Docker Compose for local dev. |

## Quick Start

```bash
# Clone
git clone https://github.com/stussysenik/auction-template.git
cd auction-template

# Start all services
docker-compose up

# Services available at:
#   React PWA:  http://localhost:5173
#   Rails API:  http://localhost:3000
#   Phoenix WS: http://localhost:4000
```

## Project Structure

```
auction-template/
├── services/
│   ├── phoenix/           # Real-time auction engine
│   └── rails/             # Admin, payments, artist management
├── packages/
│   └── ui/                # React PWA + Storybook design system
├── e2e/                   # Playwright E2E tests (Page Object Model)
├── auction-items-images/  # Artwork assets (numbered, catalogued)
├── openspec/              # Specifications and change management
├── VISION.md              # Why this exists
├── TECHSTACK.md           # Full technology documentation
├── ROADMAP.md             # Phased delivery plan
├── PROGRESS.md            # Development time ledger
└── docker-compose.yml     # Local development
```

## Design Philosophy

The template is a frame, not the painting.

- **MOMA-clean**: Black and white. Clear lines. The art is the color.
- **Typography-first**: System fonts, generous whitespace, modular scale.
- **Native CSS**: Custom properties for theming. GPU-accelerated animations only.
- **White-label**: Swap a theme file to rebrand. Zero code changes.

## Color Extraction

Every artwork gets a 32-color palette extracted via K-means++ clustering in CIELAB color space. Perceptually accurate — not RGB averages.

```
┌──────────────────────────────────────────────────┐
│ ██ ██ ██ ██ ██ ██ ██ ██ ██ ██ ██ ██ ██ ██ ██ ██ │
│ Extracted palette — proportional to coverage      │
└──────────────────────────────────────────────────┘
```

## Testing

| Layer | Tool | Pattern |
|-------|------|---------|
| Unit | ExUnit, Minitest, Vitest | Per-service unit tests |
| Component | Cypress | React components in isolation |
| E2E | Playwright | Page Object Model, full user flows |
| Visual | Chromatic | Storybook screenshot diffs |
| Versioning | semantic-release | Conventional commits |

## Documentation

- [VISION.md](VISION.md) — Why this exists and where it's going
- [TECHSTACK.md](TECHSTACK.md) — Full technology stack documentation
- [ROADMAP.md](ROADMAP.md) — Phased delivery plan
- [PROGRESS.md](PROGRESS.md) — Development time ledger

## License

MIT
