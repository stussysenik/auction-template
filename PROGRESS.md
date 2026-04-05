# Progress

Tracking what has been built, what works, and what is next for the white-label live auction platform.

---

## Table of Contents

- [Current State](#current-state)
- [Completed Milestones](#completed-milestones)
- [What Works Today](#what-works-today)
- [Known Limitations](#known-limitations)
- [Architecture Decisions](#architecture-decisions)
- [Test Coverage](#test-coverage)

---

## Current State

**Version:** 0.1.0-dev
**Branch:** `main`
**Last Updated:** 2026-04-04
**Status:** Platform scaffolded end-to-end. All services boot. Cross-service communication wired via Redis pub/sub. PWA installable. White-label theming proven.

---

## Completed Milestones

### v0.1.0 -- Platform Integration (2026-04-04)
- [x] Phoenix auction engine with GenServer-per-auction isolation
- [x] Redis pub/sub for cross-service event streaming (Phoenix → Rails)
- [x] HMAC-SHA256 shared cookie auth between Phoenix and Rails
- [x] Channel authorization (artists close own auctions only)
- [x] Channel join returns last 10 bids for reconnect state sync
- [x] Health check endpoints (Phoenix /api/health, Rails /up)
- [x] React PWA with manifest.json, icons, service worker registration
- [x] View Transitions API for smooth page navigation
- [x] Pretext canvas-based text measurement in GalleryGrid
- [x] White-label theme override proven (inverted theme CSS)
- [x] Navigation component with view transitions
- [x] ErrorBoundary component for graceful failure rendering
- [x] Offline fallback page served by service worker
- [x] Seed data: 3 artists, 5 artworks with color extraction
- [x] Real-time WebSocket wiring in AuctionRoomView
- [x] Playwright E2E tests: smoke, buyer flow, auction lifecycle, PWA, navigation, theme, error boundary
- [x] Cypress component tests: ArtworkCard, ColorPalette, GalleryGrid, ErrorBoundary, ThemeSwitching
- [x] data-testid attributes on all components for E2E testing
- [x] CI pipeline: lint, type-check, test-phoenix, test-rails, test-ui, storybook, e2e, release

### v0.0.1 -- Project Initialization (2026-04-04)
- [x] Repository created
- [x] OpenSpec initialized with Claude tooling
- [x] Brainstorming complete -- architecture decisions locked
- [x] Proposal artifact drafted (scaffold-auction-platform)
- [x] Foundation docs scaffolded (README, TECHSTACK, ROADMAP, VISION, PROGRESS)
- [x] Image assets catalogued (5 unique paintings, 8 files)

---

## What Works Today

| Feature | Status | Notes |
|---------|--------|-------|
| Repository structure | Done | Monorepo with services/, packages/, e2e/ |
| Phoenix real-time service | Done | GenServer-per-auction, anti-snipe, crash recovery |
| Rails admin/CRUD | Done | Artists, artworks, images, colors, payments, dashboard APIs |
| React PWA frontend | Done | Vite + React 19, installable PWA, service worker, view transitions |
| PostgreSQL schema | Done | Shared DB with 6+ tables, foreign keys, indexes |
| Authentication (magic link) | Done | Passwordless auth with signed cookies, shared HMAC secret |
| Stripe Connect payments | Done | Express accounts, escrow, auto-release, webhooks |
| Docker Compose (local dev) | Done | 5 services: Phoenix, Rails, React, Postgres, Redis |
| Redis pub/sub | Done | Auction lifecycle events flow Phoenix → Redis → Rails |
| Health checks | Done | Phoenix /api/health (DB + Redis), Rails /up (DB) |
| E2E test suite | Done | Playwright with smoke, buyer, artist, auction, PWA, nav, theme tests |
| Component tests | Done | Cypress component testing for all major components |
| Storybook | Done | Component library with stories for all components |
| Color extraction | Done | K-means++ clustering, 32-color CIELAB palettes |
| White-label theming | Done | Token-only CSS, inverted theme proves the swap |
| View Transitions | Done | Progressive enhancement, CSS animations on route change |
| Offline support | Done | Service worker with offline fallback page |
| Seed data | Done | 3 artists, 5 artworks, color palettes, sample users |

---

## Known Limitations

1. **No production deployment** -- Railway deployment not yet configured
2. **No multi-tenant support** -- Single deployment per collective (by design for v1)
3. **No live video integration** -- Phase 8 of roadmap
4. **No AI-powered pricing** -- Future enhancement
5. **No internationalization** -- English only for v1
6. **Redis pub/sub is fire-and-forget** -- Events lost if Rails is down; reconciliation job needed
7. **No CORS configuration** -- rack-cors commented out in Rails; needs enabling for cross-origin requests
8. **Color extraction requires ImageMagick** -- MiniMagick dependency needs ImageMagick installed

---

## Architecture Decisions

Decisions locked during v0.0.1 brainstorming phase.

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Real-time bidding | Phoenix (Elixir) | BEAM VM for fault-tolerant, low-latency WebSocket connections at scale |
| Admin / CRUD / Payments | Ruby on Rails 8 | Rapid development for catalog management, admin dashboards, Stripe integration |
| Frontend | React (Vite) PWA | Fast build tooling, offline-capable progressive web app for bidders |
| Database | Shared PostgreSQL | Single source of truth across both backend services |
| Authentication | Magic link + HMAC | Passwordless flow, shared session cookies between services |
| Payments | Stripe Connect | Multi-party payouts to artist collectives with platform fee support |
| Cross-service events | Redis pub/sub | JSON events on auction:events channel, inspectable in Redis CLI |
| Local development | Docker Compose | Multi-service orchestration matching production topology |
| E2E testing | Playwright | Cross-browser, cross-service integration testing |
| Component testing | Cypress | Isolated component testing for React UI |
| Visual documentation | Storybook | Living component library for design system |

---

## Test Coverage

| Suite | Tests | Area |
|-------|-------|------|
| Phoenix ExUnit (state machine) | 19 | State transitions, edge cases |
| Phoenix ExUnit (server) | 3+ | GenServer lifecycle, state rehydration |
| Phoenix ExUnit (channel) | 3+ | Join, bid, state sync |
| Phoenix ExUnit (auth) | 3+ | Cookie verification, expiry, signature |
| Phoenix ExUnit (health) | 1+ | Health endpoint JSON |
| Rails RSpec (services) | 6 | Checkout, escrow, color extraction, session, magic link, k-means |
| Rails RSpec (models) | 4 | Artwork, ArtworkColor, ArtworkImage, Payment |
| Rails RSpec (requests) | 6 | Artists, artworks, images, dashboard, webhooks, auth |
| Cypress (components) | 5 | ArtworkCard, ColorPalette, GalleryGrid, ErrorBoundary, ThemeSwitching |
| Playwright (E2E) | 9 | Smoke, buyer flow, artist flow, auction lifecycle, PWA, navigation, theme, error boundary, payment stubs |
| **Total** | **59+** | |
