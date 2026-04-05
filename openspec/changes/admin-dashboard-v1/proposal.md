## Why

The platform has no admin interface. Artist onboarding, listing moderation, auction oversight, and platform analytics all require direct database access or API calls. The `admin` role exists on the User model with a `require_admin!` guard, a seeded admin user is in place, and the Authorizable concern is wired into every controller — but no admin-facing UI or API endpoints exist. An admin dashboard is table stakes for operating a multi-artist auction platform.

## What Changes

- **Admin layout and routing** — `/admin` route namespace with its own layout, sidebar navigation, and `RequireAdmin` auth guard (reuses `useCurrentUser`, checks `role === "admin"`)
- **Platform overview dashboard** — stats cards: total artists, total artworks, active auctions, total revenue, total users. Recent activity feed (latest listings, completed auctions, new artist signups)
- **Artist management** — searchable/sortable table of all artists with: name, nationality, artwork count, Stripe status, join date. Actions: view profile, suspend/unsuspend
- **Artwork moderation** — table of all artworks with status filters (draft, listed, sold, archived). Actions: view detail, force-archive (remove from storefront), feature/unfeature
- **Auction monitor** — live view of active auctions with: artwork title, mode, current price, bid count, time remaining/queue size. Auto-refreshes via polling
- **User management** — table of all users with: email, role, created date. Actions: promote to admin, demote to buyer
- **Rails admin API** — new admin-namespaced endpoints: `GET /api/admin/stats`, `GET /api/admin/artists`, `GET /api/admin/artworks`, `GET /api/admin/auctions`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/role`, `POST /api/admin/artworks/:id/force-archive`

## Capabilities

### New Capabilities

- `admin-dashboard`: Platform admin interface — stats overview, artist/artwork/auction/user management with admin-only API endpoints

### Modified Capabilities

- `storefront-ui`: Admin routes and navigation link for admin users
- `artist-management`: Force-archive endpoint, artist suspend/unsuspend

## Impact

- **React app** (`packages/ui/`): New admin views, components, routes, RequireAdmin guard
- **Rails API** (`services/rails/`): New `Api::Admin` controller namespace with admin-only endpoints
- **E2E tests** (`e2e/`): Admin dashboard smoke and CRUD flow tests
