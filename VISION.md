# VISION

## The Problem

Artists lose 15-30% of every sale to platforms that add no creative value.
Shopify takes its cut. Etsy takes its cut. Every marketplace sits between
the artist and their collector, extracting rent for infrastructure the
artist never asked to depend on.

The math is simple: on a $500 piece, platform fees eat $75-150 before
the artist sees a dollar. Multiply across a collective of 15 artists
doing monthly drops, and you are watching tens of thousands per year
disappear into someone else's margin.

This exists to eliminate that margin entirely.

```
  Traditional                    This Platform
  ──────────                     ─────────────
  Sale Price     $500            Sale Price     $500
  - Platform      15%            - Stripe        2.9% + $0.30
  - Payment       2.9%           - Platform      0%
  ──────────────────             ──────────────────
  Artist gets    $410            Artist gets    $485
```

The artist keeps everything. Stripe processes the payment. That is it.


## What This Is

A white-label live auction platform built as a parametric template.
Not a SaaS product. Not a marketplace. A production-grade codebase that
any artist collective can deploy as their own, under their own domain,
with their own identity.

One template. Infinite storefronts. Zero platform tax.

```
  ┌─────────────────────────────────────────────────┐
  │              AUCTION TEMPLATE                    │
  │                                                  │
  │   ┌──────────┐  ┌──────────┐  ┌──────────┐     │
  │   │Collective│  │Collective│  │Collective│ ... │
  │   │    A     │  │    B     │  │    C     │     │
  │   └────┬─────┘  └────┬─────┘  └────┬─────┘     │
  │        │              │              │           │
  │   own domain     own domain     own domain      │
  │   own brand      own brand      own brand       │
  │   own Stripe     own Stripe     own Stripe      │
  │   own data       own data       own data        │
  └─────────────────────────────────────────────────┘
```

Each deployment is sovereign. The template provides the engine.
The collective provides the identity. Nothing is shared between
deployments except the codebase itself.


## Architecture

Three services, one database, clear boundaries.

```
                    ┌───────────────────────┐
                    │     React (Vite)      │
                    │     PWA Frontend      │
                    │                       │
                    │  Design tokens, GPU   │
                    │  animations, headless │
                    │  components           │
                    └───────┬───────┬───────┘
                            │       │
                   REST/GQL │       │ WebSocket
                            │       │
                 ┌──────────▼──┐ ┌──▼──────────┐
                 │  Rails 8    │ │  Phoenix     │
                 │             │ │  (Elixir)    │
                 │  Admin      │ │              │
                 │  CRUD       │ │  Auction     │
                 │  Payments   │ │  state       │
                 │  Auth       │ │  machine     │
                 │  Metadata   │ │  Real-time   │
                 │             │ │  channels    │
                 └──────┬──────┘ └──────┬───────┘
                        │               │
                        │  Shared       │
                        └──────┬────────┘
                               │
                        ┌──────▼──────┐
                        │ PostgreSQL  │
                        │             │
                        │ Clear table │
                        │ ownership   │
                        └─────────────┘
```

**Why three services instead of one?**

Because each has a fundamentally different runtime profile.

Phoenix handles thousands of concurrent WebSocket connections with
microsecond-level state transitions. This is what Elixir was built for.
The BEAM VM does not drop connections under load. It does not need
horizontal scaling for the traffic volumes artist collectives generate.
It just works.

Rails handles the CRUD that every web application needs: user accounts,
artist dashboards, payment processing, image uploads, metadata management.
Rails is unmatched at this. Fighting the framework to do real-time
bidding in Rails would be engineering malpractice. Using Elixir for
admin panels would be equally wasteful.

React (Vite) delivers the PWA that collectors interact with. Server-side
rendering where it matters. Client-side hydration for real-time auction
state. Offline capability for browsing. Push notifications for drops.


## Reliability

Flash-sale drops are the highest-stakes moment in this system. When a
Supreme or Palace drop happens, thousands of people hit the same endpoint
within the same second. Most platforms buckle. This one must not.

The reliability model:

```
  Load spike           Phoenix response
  ──────────           ────────────────
  1,000 concurrent     Normal operation. Single BEAM node.
  5,000 concurrent     Normal operation. Connection pools sized.
  10,000 concurrent    Graceful degradation. Queue-based admission.
  50,000+ concurrent   Multiple BEAM nodes. Still sub-100ms bids.
```

Elixir's actor model means each auction is an isolated process. One
auction failing cannot cascade to another. The supervisor tree restarts
crashed processes in microseconds. This is not aspirational. This is
how the BEAM VM works by default.

Auction state transitions are serialized through a finite state machine
with exactly four modes:

- **Timed auction** -- countdown clock, highest bid wins at zero
- **Live drop** -- Supreme/Palace model, first valid claim wins
- **Open bidding** -- artist closes the auction manually
- **Fixed price** -- direct purchase, no bidding

Each mode has explicit state transitions. No ambiguous states. No race
conditions on bid acceptance. The state machine is the source of truth,
and PostgreSQL is the durable log.


## Design Philosophy

The template is a frame, not the painting.

Every design decision follows one principle: the artwork is the only
thing that matters. The interface exists to present work the way a
gallery wall presents a painting -- with enough space, enough quiet,
and enough respect to let the work speak.

```
  ┌─────────────────────────────────────────┐
  │                                         │
  │                                         │
  │                                         │
  │            [ artwork ]                  │
  │                                         │
  │                                         │
  │                                         │
  │  Title                     Current bid  │
  │  Artist                    Time left    │
  │                                         │
  │            [ Place Bid ]                │
  │                                         │
  └─────────────────────────────────────────┘
```

Concrete principles:

- **Black and white.** Color comes from the artwork, not the chrome.
- **Typography-first.** Type selection carries 50% of the design weight.
  The system uses a carefully paired serif/sans-serif stack that reads
  clean at every viewport.
- **Native CSS.** No Tailwind. No CSS-in-JS. Custom properties for
  theming. Container queries for layout. GPU-accelerated transforms
  for transitions. The platform ships zero runtime CSS overhead.
- **Skeleton loading.** Boneyard states that maintain layout geometry
  while content resolves. No layout shift. No spinners.
- **CIELAB color extraction.** 32 colors extracted per artwork,
  available as design tokens. The frame can subtly respond to what
  it holds.

The white-label identity system means each collective controls:
typography, logo, accent color, layout density, and copy. The template
provides the grid. The collective fills it.


## Progressive Artist Autonomy

The platform grows with its artists. Day one, a collective admin
manages everything. Over time, individual artists gain tools to
manage their own practice.

```
  Phase 1: Collective-managed
  ───────────────────────────
  Admin uploads work, sets prices, manages drops.
  Artists focus on making work.

  Phase 2: Artist dashboards
  ──────────────────────────
  Artists upload their own work.
  Artists set their own prices.
  Artists see their own sales data.
  Admin retains collective-level controls.

  Phase 3: Self-service
  ─────────────────────
  Artists manage their full presence.
  Payout splits configurable per artist.
  Collective becomes a curatorial layer,
  not an operational bottleneck.
```

Magic link authentication from day one. No passwords. Artists
authenticate with their email. The system meets them where they are.


## Long-term Trajectory

```
  Now              Near              Far
  ───              ────              ───
  PWA              React Native      Global artist market
  (Vite)           or Flutter        network
                   native apps
                                     Federated collective
  Single           Multi-region      discovery
  deployment       PostgreSQL
                                     On-chain provenance
  Stripe           Multi-gateway     (optional, not required)
  Connect          payments
                                     Artist-to-artist
  English          i18n              secondary market
  only             multi-locale      with royalty splits
```

The PWA ships first because it reaches every device with zero
friction. Native apps follow when the interaction patterns demand
capabilities the browser cannot provide -- push notification
reliability, camera integration for AR preview, offline auction
participation.

The long play is a network of sovereign storefronts that can
optionally discover each other. Not a marketplace. A federation.
Each collective retains full ownership. Collectors can browse
across collectives if both parties opt in.


## Founding Belief

This project exists because a small number of people decided to
build their own tools instead of renting them.

The auction platform is not a product to sell. It is infrastructure
to own. The codebase is the asset. Every hour spent building it
compounds. Every hour spent configuring Shopify evaporates the
moment you leave.

Rare design engineers -- people who can hold both the aesthetic
and the technical in their head simultaneously -- are the ones
who build tools like this. They do not accept the trade-offs that
off-the-shelf platforms force. They do not believe that "good enough"
infrastructure is good enough for the work they care about.

The template is the proof: production-grade reliability, gallery-grade
design, zero platform tax. Built once, deployed everywhere, owned
entirely by the people who use it.

```
  Revenue model:
  ──────────────
  Sale price
  - Stripe fees (2.9% + $0.30)
  ─────────────────────────────
  = Artist revenue

  That is the entire model.
  There is no line three.
```
