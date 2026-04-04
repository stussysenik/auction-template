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

**Version:** 0.0.1-dev
**Branch:** `main`
**Last Updated:** 2026-04-04
**Status:** Project initialized. OpenSpec proposal drafted. Foundation docs in progress.

---

## Completed Milestones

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
| Repository structure | Initialized | Git repo with OpenSpec and image assets |
| OpenSpec tooling | Initialized | Proposal workflow configured for Claude |
| Image asset catalogue | Initialized | 5 paintings across 8 files ready for seed data |
| Phoenix real-time service | Not started | Elixir/Phoenix for live bidding engine |
| Rails admin/CRUD | Not started | Rails 8 for admin dashboard, payments, catalog |
| React PWA frontend | Not started | Vite + React for bidder-facing UI |
| PostgreSQL schema | Not started | Shared database for both services |
| Authentication (magic link) | Not started | Passwordless auth flow |
| Stripe Connect payments | Not started | Artist payouts and platform fees |
| Railway deployment | Not started | Production hosting target |
| Docker Compose (local dev) | Not started | Local multi-service orchestration |
| E2E test suite | Not started | Playwright for cross-service integration |
| Component tests | Not started | Cypress component testing |
| Storybook | Not started | Component library and visual documentation |

---

## Known Limitations

1. **Nothing is built yet** -- This is v0.0.1. All services, infrastructure, and UI exist only as architecture decisions and proposal artifacts. No runnable code has been written.
2. **No database schema** -- Data models for auctions, lots, bids, users, and payments have not been defined.
3. **No CI/CD pipeline** -- No GitHub Actions, no automated testing, no deployment automation.
4. **No auth system** -- Magic link authentication is planned but not implemented.
5. **No payment integration** -- Stripe Connect is the target but no keys, webhooks, or payout logic exist.
6. **No real-time infrastructure** -- Phoenix Channels for live bidding have not been scaffolded.
7. **No multi-tenant support** -- White-label configuration (branding, domains, theming) is designed but not built.

---

## Architecture Decisions

Decisions locked during v0.0.1 brainstorming phase.

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Real-time bidding | Phoenix (Elixir) | BEAM VM for fault-tolerant, low-latency WebSocket connections at scale |
| Admin / CRUD / Payments | Ruby on Rails 8 | Rapid development for catalog management, admin dashboards, Stripe integration |
| Frontend | React (Vite) PWA | Fast build tooling, offline-capable progressive web app for bidders |
| Database | Shared PostgreSQL | Single source of truth across both backend services |
| Authentication | Magic link | Passwordless flow reduces friction for auction participants |
| Payments | Stripe Connect | Multi-party payouts to artist collectives with platform fee support |
| Deployment | Railway | Managed infrastructure with native Docker support |
| Local development | Docker Compose | Multi-service orchestration matching production topology |
| E2E testing | Playwright | Cross-browser, cross-service integration testing |
| Component testing | Cypress | Isolated component testing for React UI |
| Visual documentation | Storybook | Living component library for design system |

---

## Test Coverage

| Suite | Tests | Area |
|-------|-------|------|
| Phoenix (bidding engine) | 0 | Not started |
| Rails (admin/payments) | 0 | Not started |
| React (components) | 0 | Not started |
| Playwright (E2E) | 0 | Not started |
| Cypress (component) | 0 | Not started |
| **Total** | **0** | |
