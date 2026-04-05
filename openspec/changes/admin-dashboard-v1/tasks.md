## 1. Rails — Database Migration

- [x] 1.1 Add `suspended` boolean column (default false) to artists table. Create migration in `services/rails/db/migrate/`. Run migration.

## 2. Rails — Admin API Endpoints

- [x] 2.1 Create `Api::Admin::StatsController` with `GET /api/admin/stats`: returns `total_artists`, `total_artworks`, `active_auctions` (listed with auction_mode), `total_revenue_cents` (completed payments sum), `total_users`. Protected by `require_admin!`. Add route under `namespace :admin` inside `namespace :api`.
- [x] 2.2 Create `Api::Admin::ArtistsController` with: `GET /api/admin/artists` (paginated, includes artworks_count, suspended status), `PATCH /api/admin/artists/:id/suspend` (sets suspended=true), `PATCH /api/admin/artists/:id/unsuspend` (sets suspended=false). All protected by `require_admin!`.
- [x] 2.3 Create `Api::Admin::ArtworksController` with: `GET /api/admin/artworks` (paginated, filterable by status, includes artist name), `POST /api/admin/artworks/:id/force-archive` (sets status to archived regardless of current status). Protected by `require_admin!`.
- [x] 2.4 Create `Api::Admin::AuctionsController` with: `GET /api/admin/auctions` (active artworks with auction_mode set, includes artist name). Protected by `require_admin!`.
- [x] 2.5 Create `Api::Admin::UsersController` with: `GET /api/admin/users` (paginated), `PATCH /api/admin/users/:id/role` (validates role in buyer/artist/admin). Protected by `require_admin!`.
- [x] 2.6 Update public artwork scopes to exclude suspended artists: modify `Artwork.listed` scope (or the artworks index endpoint) to join on artists and filter out `artists.suspended = true`.

## 3. React — Admin Auth & Layout

- [x] 3.1 Create `RequireAdmin` component in `packages/ui/src/components/RequireAdmin.tsx`: uses `useCurrentUser`, redirects non-admins to `/`. Similar to RequireAuth but checks `user.role === "admin"`.
- [x] 3.2 Create `AdminLayout` component in `packages/ui/src/components/AdminLayout.tsx` with CSS Module: sidebar with links to Overview (/admin), Artists (/admin/artists), Artworks (/admin/artworks), Auctions (/admin/auctions), Users (/admin/users). Header shows "Admin". Same CSS Grid pattern as DashboardLayout. Uses `<Outlet />` for nested routes.
- [x] 3.3 Register admin routes in `App.tsx`: all 5 admin routes nested under `<RequireAdmin>` + `<AdminLayout>`. Create placeholder view files. Update Navigation to show "Admin" link when `user.role === "admin"`.

## 4. React — Admin Views

- [x] 4.1 Create `AdminOverview` view in `packages/ui/src/views/admin/AdminOverview.tsx` with CSS Module: fetches `/api/admin/stats`, renders 5 stat cards (Total Artists, Total Artworks, Active Auctions, Revenue, Total Users) in a responsive grid.
- [x] 4.2 Create `AdminArtists` view in `packages/ui/src/views/admin/AdminArtists.tsx` with CSS Module: fetches `/api/admin/artists`, renders table with Name, Nationality, Artworks count, Stripe Status, Suspended badge, Joined date. Suspend/Unsuspend buttons with confirmation dialog.
- [x] 4.3 Create `AdminArtworks` view in `packages/ui/src/views/admin/AdminArtworks.tsx` with CSS Module: fetches `/api/admin/artworks`, filter buttons (All/Draft/Listed/Sold/Archived), table with Title, Artist, Status, Mode, Price, Created. "Archive" button with confirmation dialog calls force-archive.
- [x] 4.4 Create `AdminAuctions` view in `packages/ui/src/views/admin/AdminAuctions.tsx` with CSS Module: fetches `/api/admin/auctions`, table with Title, Artist, Mode, Price, Status. Auto-refreshes every 5 seconds via `setInterval` + re-fetch. Shows "No active auctions" empty state.
- [x] 4.5 Create `AdminUsers` view in `packages/ui/src/views/admin/AdminUsers.tsx` with CSS Module: fetches `/api/admin/users`, table with Email, Role, Joined. Role dropdown per row with confirmation dialog on change, calls `PATCH /api/admin/users/:id/role`.

## 5. Shared — Confirmation Dialog

- [x] 5.1 Create `ConfirmDialog` component in `packages/ui/src/components/ConfirmDialog.tsx` with CSS Module: modal overlay with title, message, Cancel and Confirm buttons. Confirm button accepts a `variant` prop ("danger" for destructive actions). Used by admin suspend, force-archive, and role change actions.

## 6. Tests

- [x] 6.1 Add Rails request specs for all admin endpoints: stats returns correct counts, artists list/suspend/unsuspend, artworks list/force-archive, users list/role-change. Verify non-admin gets 403 on all endpoints.
- [x] 6.2 Add Playwright E2E tests: admin overview shows stats, artist table loads, suspend/unsuspend flow, artwork table with filters, force-archive flow, user role change.
