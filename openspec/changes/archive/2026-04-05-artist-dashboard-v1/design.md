## Context

The platform has a complete backend (Rails API + Phoenix real-time engine) and a buyer-facing React PWA. Artists currently have no frontend interface — all artist actions (listing creation, profile management, sales tracking) require direct API calls or admin intervention. The Rails API already exposes artist CRUD (`/api/artists`), artwork CRUD (`/api/artworks`), dashboard stats (`/api/dashboard`), and Stripe onboarding (`/api/stripe/onboard`). The React app has four buyer routes: gallery, artwork detail, auction room, and artist page.

**Constraints:**
- The React app uses CSS Modules + design tokens (no Tailwind, no CSS-in-JS)
- Authentication is magic-link + HMAC shared cookies between Rails and Phoenix
- The dashboard controller already exists but returns basic stats and a TODO stub for payouts
- Artwork model already supports `draft`/`listed`/`sold`/`archived` status and four auction modes

## Goals / Non-Goals

**Goals:**
- Artists can create, edit, publish, and archive artwork listings entirely from the browser
- Artists see real-time stats: active listings, ongoing auctions, revenue, sales history
- Artwork creation includes auction mode selection with mode-specific configuration
- Profile self-management (bio, nationality, profile image URL)
- All new views follow the existing design system (B&W, typography-first, CSS Modules + tokens)

**Non-Goals:**
- Image upload pipeline (WebP conversion, responsive variants, CDN) — Phase 6 scope; for now, artists provide image URLs directly
- Drag-and-drop image reordering — future enhancement
- Real-time dashboard updates via WebSocket — keep it simple with fetch-on-load for v1
- Stripe payout detail (pending transfers, arrival dates) — requires Stripe Connect API integration not yet wired; show placeholder
- Sales analytics charts/graphs — plain table for v1, chart library is Phase 6

## Decisions

### 1. Dashboard as nested routes under `/dashboard`

All artist-facing views live under `/dashboard/*`. This gives a clear URL namespace and lets us add a layout wrapper (sidebar nav, auth guard) without affecting buyer routes.

**Routes:**
- `/dashboard` — stats overview + recent sales
- `/dashboard/artworks` — artwork management list
- `/dashboard/artworks/new` — artwork creation form
- `/dashboard/artworks/:id/edit` — artwork edit form
- `/dashboard/profile` — profile editing

**Alternative considered:** Separate `/artist-admin/*` namespace. Rejected because "dashboard" is the conventional term and avoids confusion with the public `/artists/:slug` route.

### 2. Auth guard via a `useCurrentUser` hook + `<RequireAuth>` wrapper

A `useCurrentUser` hook fetches `GET /auth/me` on mount and caches the result. A `<RequireAuth>` route wrapper redirects to `/` (with a toast) if not authenticated or not an artist. This is consistent with the existing magic-link auth flow.

**Alternative considered:** Server-side redirect. Rejected because this is an SPA — the server doesn't render routes.

### 3. Artwork lifecycle transitions as dedicated Rails endpoints

Add `POST /api/artworks/:id/publish` and `POST /api/artworks/:id/archive` instead of overloading PATCH with status changes. Dedicated endpoints are easier to authorize and audit.

**Alternative considered:** PATCH with `{ status: "listed" }`. Rejected because status transitions have side effects (emitting events to Phoenix) and deserve explicit validation.

### 4. Form state management with controlled components + `useReducer`

Artwork creation has enough fields (title, description, medium, year, dimensions, price, auction mode, mode config) to warrant `useReducer` over individual `useState` calls. No form library — the form is a single page with inline validation.

**Alternative considered:** React Hook Form. Rejected as an unnecessary dependency for one form.

### 5. Dashboard layout with CSS Grid sidebar

A `DashboardLayout` component provides a sidebar nav (links to overview, artworks, profile) + main content area. On mobile, the sidebar collapses to a top nav bar. Uses CSS Grid with `grid-template-columns: auto 1fr` and a media query at 768px.

**Alternative considered:** Tab-based navigation without sidebar. Rejected because the dashboard will grow (analytics, settings) and a sidebar scales better.

## Risks / Trade-offs

**[Risk] Image URLs instead of uploads** — Artists must provide URLs manually, which is friction. → **Mitigation:** Clearly labeled as v1 limitation. Phase 6 adds the full upload pipeline. The image URL field includes helper text.

**[Risk] No real-time dashboard stats** — Active auction count could be stale. → **Mitigation:** Stats refresh on every page load via `GET /api/dashboard`. Good enough for v1 since artists aren't staring at the dashboard during auctions.

**[Risk] Stripe payout stub** — Pending payouts section shows "Coming soon" instead of real data. → **Mitigation:** The endpoint exists and returns an empty array. When Stripe Connect integration is wired, it fills in without frontend changes.

**[Risk] No optimistic UI on publish/archive** — State transitions wait for server confirmation before updating UI. → **Mitigation:** These are infrequent actions (not bid-speed). Loading state on the button is sufficient.
