## Context

The Rails app has an `admin` role on User, a `require_admin!` concern, and a seeded admin account. No admin-facing endpoints or UI exist. The artist dashboard (Phase 4) established patterns for authenticated layouts, route guards, and API fetching that can be reused. The platform currently has 3 artists, 5 artworks, and several users in seed data.

## Goals / Non-Goals

**Goals:**
- Admins can see platform-wide stats at a glance
- Admins can manage artists (view, suspend/unsuspend)
- Admins can moderate artworks (view, force-archive, feature/unfeature)
- Admins can monitor active auctions in real-time
- Admins can manage user roles (promote/demote)
- All admin endpoints are protected by `require_admin!`

**Non-Goals:**
- Admin audit log (defer — good idea but not v1)
- Bulk operations (select multiple, batch action)
- Admin notifications or alerts
- Content moderation AI
- Admin-specific theme or branding

## Decisions

### 1. Admin routes under `/admin` with separate layout

Mirror the artist dashboard pattern: `/admin/*` routes wrapped in `<RequireAdmin>` + `<AdminLayout>`. The admin layout has its own sidebar with links to: Overview, Artists, Artworks, Auctions, Users. Uses the same CSS Grid sidebar pattern as DashboardLayout but with an "Admin" header to distinguish it.

### 2. Rails `Api::Admin` namespace

All admin endpoints live under `namespace :admin` inside the existing `namespace :api`. This gives URLs like `GET /api/admin/stats`. Each admin controller calls `require_admin!` via `before_action`. This is cleaner than adding admin actions to existing controllers.

### 3. Stats endpoint aggregates in SQL

`GET /api/admin/stats` runs count queries: `Artist.count`, `Artwork.count`, `Artwork.listed.count`, `Payment.completed.sum(:amount_cents)`, `User.count`. Single endpoint, one round trip. No caching needed at current scale.

### 4. Artist suspend via a `suspended` boolean column

Add `suspended` boolean (default false) to artists table. Suspended artists' artworks are hidden from public listings (existing `listed` scope gets a `where(artist: { suspended: false })` join). Admin can toggle via `PATCH /api/admin/artists/:id/suspend` and `PATCH /api/admin/artists/:id/unsuspend`.

**Alternative considered:** Status enum on Artist. Rejected — suspend/unsuspend is a binary toggle, not a state machine.

### 5. Force-archive via existing archive mechanism

`POST /api/admin/artworks/:id/force-archive` sets status to `archived` regardless of current status (unlike the artist-facing archive which only works on `listed` artworks). Admin can archive drafts, listed, or even sold items.

### 6. Auction monitor uses polling, not WebSocket

The admin auction monitor polls `GET /api/admin/auctions` every 5 seconds. Using WebSocket would require admin-specific channel subscriptions for every active auction, which is complex. Polling is simpler and 5s granularity is fine for monitoring.

## Risks / Trade-offs

**[Risk] No pagination on admin tables at v1 scale** — With 3 artists and 5 artworks, pagination isn't needed. → **Mitigation:** Add `page` and `per_page` params to all admin list endpoints now. Frontend can add pagination UI later.

**[Risk] Suspend hides artworks but doesn't stop active auctions** — A suspended artist's active auction keeps running. → **Mitigation:** Document this as expected behavior. Admin should force-archive artworks separately. Future: auto-close auctions on suspend.

**[Risk] No confirmation dialogs for destructive actions** — Role changes and force-archive are immediate. → **Mitigation:** Add confirmation modals for destructive actions (promote, suspend, force-archive).
