# Platform Buildout V1 — Execution Plan

> Change: `openspec/changes/platform-buildout-v1/`
> Branch: `main` (HEAD: `d47bcda`)
> Date: 2026-04-05

## Why

The auction-template is scaffolded but not launchable. Dashboard/admin pages show empty states without Rails, no login or payment UI exists, and the design tokens are still Lightning (flat/industrial). This plan evolves the platform from "demo-able" to "shippable" by finishing every page with real MillerScottie content and Glyph design tokens.

## Approach

Three phases with checkpoint gates. Foundation first (tokens + mock data), then 7 independent feature slices in parallel, then testing.

**Key insight:** CSS modules don't hardcode any overrides — updating `base.css` alone propagates Glyph tokens to all 33+ components automatically. This makes Phase 0 a ~50 LOC change.

## Phases

### Phase 0: Foundation (2 parallel agents)
- **Task 1:** Glyph tokens — `base.css`, `App.css`, `Tokens.stories.tsx`
- **Task 2:** Mock data — expand `mock.ts` to 30 artworks + dashboard/admin/payment datasets
- **Gate:** `npx tsc --noEmit && npx vite build`

### Phase 1: Features (up to 7 parallel agents)
- **Task 3:** Auction Page — `AuctionPage.tsx` two-panel layout wrapping existing room components
- **Task 4:** Auth UI — `LoginPage.tsx` magic link flow + RequireAuth redirect
- **Task 5:** Artists Index — `ArtistsIndex.tsx` + `ArtistCard.tsx` grid page
- **Task 6:** Dashboard wiring — mock fallback in 5 dashboard views
- **Task 7:** Admin wiring — mock fallback in 5 admin views
- **Task 8:** Payment UI — Stripe onboarding, checkout, payment history
- **Task 9:** Deployment Config — `site.json`, config loader, feature flags
- **Gate:** `npx tsc --noEmit && npx vite build && npm run lint`

### Phase 2: Verification (1 agent)
- **Task 11:** Playwright E2E updates, new Storybook stories, build verification
- **Gate:** `npx playwright test` all green

### Out of Scope
- **Task 10:** mlsc-studio repository — separate repo, defer to dedicated session

## File Ownership

No two tasks modify the same file. `App.tsx` is shared but append-only (each task adds 1-2 route lines). See full matrix in the Claude plan file.

## Patterns to Reuse

1. **Mock fallback:** `api.call().catch(async () => { await delay(); setMockData(); })` — established in Gallery.tsx, ArtworkDetail.tsx
2. **Auth state:** `useCurrentUser()` hook with module-level cache + DEV fallback
3. **Auction state:** `useAuction()` + `useBid()` hooks for WebSocket + bid management
4. **Layout:** DashboardLayout/AdminLayout sidebar + Outlet pattern
5. **CSS:** Mobile-first, breakpoint at 768px, all values via CSS custom properties
