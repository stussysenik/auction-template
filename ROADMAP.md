# Roadmap

Where the white-label live auction platform is headed. Organized by phase, roughly in priority order.

---

## Table of Contents

- [Phase 1: Foundation (Current)](#phase-1-foundation-current)
- [Phase 2: Auction Engine](#phase-2-auction-engine)
- [Phase 3: Payments + Auth](#phase-3-payments--auth)
- [Phase 4: Artist Dashboard](#phase-4-artist-dashboard)
- [Phase 5: Live Drops + Advanced Auction](#phase-5-live-drops--advanced-auction)
- [Phase 6: Design System Maturity](#phase-6-design-system-maturity)
- [Phase 7: Scale + Platform](#phase-7-scale--platform)
- [Phase 8: Native + Global](#phase-8-native--global)
- [Ideas & Explorations](#ideas--explorations)

---

## Phase 1: Foundation (Current)

Everything needed to stand up the monorepo, establish conventions, and prove the stack works end to end.

- [ ] Monorepo scaffold (Phoenix + Rails + React)
- [ ] Shared PostgreSQL schema
- [ ] Design tokens + Storybook
- [ ] Basic artist/artwork CRUD (Rails)
- [ ] Image asset pipeline (rename, optimize)
- [ ] Foundation docs (README, TECHSTACK, VISION, PROGRESS)
- [ ] Docker Compose local dev
- [ ] CI/CD with semantic-release

**Why this matters:** A multi-runtime platform (Elixir for real-time, Ruby for CRUD, React for UI) needs disciplined shared infrastructure from day one. Getting the schema, tokens, and CI right here prevents drift that becomes expensive to fix once auctions are live.

---

## Phase 2: Auction Engine

The core real-time auction system, built on Phoenix's concurrency model.

- [ ] Phoenix auction state machine (GenServer per auction)
- [ ] Timed auctions (countdown, anti-snipe extension)
- [ ] WebSocket channels for live bid streaming
- [ ] Bid validation and conflict resolution
- [ ] Auction room UI (React)
- [ ] Boneyard skeleton loading

**Why this matters:** The auction engine is the product. A GenServer-per-auction architecture gives each auction isolated state, fault tolerance via supervision trees, and sub-millisecond bid processing. Anti-snipe extensions and conflict resolution are what separate a serious auction platform from a countdown timer with a form.

---

## Phase 3: Payments + Auth

Authentication and the full money pipeline from bid to payout.

- [ ] Magic link authentication (Rails)
- [ ] Session sharing (Rails to Phoenix via signed tokens)
- [ ] Stripe Connect onboarding for artists
- [ ] Buyer checkout with escrow hold
- [ ] Payout to artist on confirmation
- [ ] Payment history and receipts

**Why this matters:** Cross-runtime session sharing is a hard problem that must be solved cleanly -- a buyer who authenticates in Rails and then joins a Phoenix WebSocket auction room cannot be asked to log in twice. Stripe Connect with escrow holds protects both parties: buyers know funds are secured, artists know payouts are guaranteed.

---

## Phase 4: Artist Dashboard

Self-service tools for artists to list work, configure auctions, and track sales.

- [ ] Artwork listing creation with metadata
- [ ] 32-color CIELAB extraction per artwork
- [ ] Auction mode selector (timed / drop / open / fixed)
- [ ] Sales analytics
- [ ] Self-management tools

**Why this matters:** The platform scales by making artists autonomous. CIELAB color extraction gives each artwork a perceptual color fingerprint that enables palette-based discovery, cross-artist curation, and design system theming driven by the art itself.

---

## Phase 5: Live Drops + Advanced Auction

Beyond timed auctions: drops, open bidding, and fixed price sales.

- [ ] Supreme/Palace-style queue system
- [ ] Inventory management for drops
- [ ] Open bidding (manual close)
- [ ] Fixed price instant purchase
- [ ] Anti-bot protection

**Why this matters:** Different works sell differently. A limited-edition print drop needs queue fairness and inventory tracking. A one-of-one painting needs open bidding with manual close so the artist controls the moment. Supporting all four modes (timed, drop, open, fixed) on one platform eliminates the need for artists to split across services.

---

## Phase 6: Design System Maturity

From working components to a production design system that supports white-label theming.

- [ ] Full Storybook design system
- [ ] Figma MCP SVG/vector component library
- [ ] CSS token theming (white-label identity switching)
- [ ] Playwright E2E full coverage
- [ ] Cypress component test suite
- [ ] Visual regression via Chromatic

**Why this matters:** White-label is the business model. CSS token theming must swap an entire visual identity -- typography, color, spacing, motion -- without touching component code. Chromatic visual regression ensures a theme change for one artist storefront does not break another.

---

## Phase 7: Scale + Platform

From single-artist to multi-artist platform with progressive autonomy.

- [ ] Multi-artist storefronts (parametric for 15+ artists)
- [ ] Artist onboarding flow
- [ ] Progressive autonomy (tiered self-management)
- [ ] Performance hardening (load testing, stress testing)
- [ ] Railway production deploy

**Why this matters:** Parametric storefronts mean each new artist is a configuration, not a codebase fork. Progressive autonomy starts artists with guardrails (curated listings, reviewed pricing) and unlocks full control as they demonstrate platform fluency. Load testing must validate that 15+ concurrent auctions with hundreds of bidders per room do not degrade bid latency.

---

## Phase 8: Native + Global

Reach beyond the browser and beyond English-speaking markets.

- [ ] PWA optimization
- [ ] React Native / Flutter native app
- [ ] Multi-language / multi-currency
- [ ] Global CDN for art images
- [ ] SEO for gallery pages

**Why this matters:** Art collectors bid from phones. A PWA gets push notifications and offline browsing immediately; a native app follows for collectors who want the full experience. Multi-currency support is non-negotiable for international artists -- a buyer in Tokyo and a buyer in London must both see prices in their local currency with conversion handled transparently.

---

## Ideas & Explorations

Things worth investigating but not yet committed to.

- **AI-assisted cataloging** -- Use vision models to auto-generate artwork descriptions, detect medium, and suggest categories from uploaded images
- **Provenance chain** -- On-chain or signed-certificate provenance tracking that follows a work through resale, giving collectors verifiable ownership history
- **Collector profiles** -- Taste graphs built from bidding history and color palette preferences, powering personalized discovery feeds
- **Artist collaboration rooms** -- Shared auction events where multiple artists drop work simultaneously, cross-pollinating collector audiences
- **Secondary market** -- Collector-to-collector resale with artist royalty splits enforced at the platform level
- **Live video integration** -- Artist-hosted live streams synced to auction countdowns, turning sales into performances
- **Accessibility auditing** -- WCAG 2.2 AA compliance across all auction flows, ensuring the platform works with screen readers and alternative input devices
- **Dynamic reserve pricing** -- Machine learning models that suggest reserve prices based on artist history, comparable sales, and collector demand signals
