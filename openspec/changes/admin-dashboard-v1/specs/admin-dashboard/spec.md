# admin-dashboard

Platform admin interface for managing artists, artworks, auctions, and users. Protected by admin role. Provides stats overview, CRUD management tables, and real-time auction monitoring.

**Capability**: `admin-dashboard`
**Service**: Rails API + React PWA

---

## ADDED Requirements

### Requirement: Admin Stats API

The system SHALL provide a `GET /api/admin/stats` endpoint protected by `require_admin!` that returns platform-wide aggregate statistics.

#### Scenario: Stats returned for admin

- **WHEN** an authenticated admin calls `GET /api/admin/stats`
- **THEN** the system SHALL return JSON with: `total_artists` (count), `total_artworks` (count), `active_auctions` (artworks with status listed and auction_mode set), `total_revenue_cents` (sum of completed payments), `total_users` (count)

#### Scenario: Non-admin rejected

- **WHEN** a non-admin user calls `GET /api/admin/stats`
- **THEN** the system SHALL return 403 Forbidden

### Requirement: Admin Artists API

The system SHALL provide `GET /api/admin/artists` returning a paginated list of all artists with counts, and `PATCH /api/admin/artists/:id/suspend` / `PATCH /api/admin/artists/:id/unsuspend` to toggle artist suspension.

#### Scenario: List all artists

- **WHEN** an admin calls `GET /api/admin/artists`
- **THEN** the system SHALL return a paginated array of artists with: id, name, nationality, artworks_count, stripe_connect_status, suspended, created_at

#### Scenario: Suspend an artist

- **WHEN** an admin calls `PATCH /api/admin/artists/:id/suspend`
- **THEN** the system SHALL set the artist's `suspended` field to true and return the updated artist JSON

#### Scenario: Unsuspend an artist

- **WHEN** an admin calls `PATCH /api/admin/artists/:id/unsuspend`
- **THEN** the system SHALL set the artist's `suspended` field to false and return the updated artist JSON

### Requirement: Admin Artworks API

The system SHALL provide `GET /api/admin/artworks` returning a paginated, filterable list of all artworks, and `POST /api/admin/artworks/:id/force-archive` to archive any artwork regardless of status.

#### Scenario: List all artworks with filters

- **WHEN** an admin calls `GET /api/admin/artworks` with optional `status` filter param
- **THEN** the system SHALL return a paginated array of artworks with: id, title, artist_name, status, auction_mode, starting_price_cents, created_at

#### Scenario: Force-archive an artwork

- **WHEN** an admin calls `POST /api/admin/artworks/:id/force-archive`
- **THEN** the system SHALL set the artwork's status to `archived` regardless of current status and return the updated artwork JSON

### Requirement: Admin Auctions API

The system SHALL provide `GET /api/admin/auctions` returning all active auctions with current state for monitoring.

#### Scenario: List active auctions

- **WHEN** an admin calls `GET /api/admin/auctions`
- **THEN** the system SHALL return an array of artworks with status `listed` and a non-null auction_mode, including: id, title, artist_name, auction_mode, starting_price_cents, status, created_at

### Requirement: Admin Users API

The system SHALL provide `GET /api/admin/users` returning all users, and `PATCH /api/admin/users/:id/role` to change a user's role.

#### Scenario: List all users

- **WHEN** an admin calls `GET /api/admin/users`
- **THEN** the system SHALL return a paginated array of users with: id, email, role, created_at

#### Scenario: Change user role

- **WHEN** an admin calls `PATCH /api/admin/users/:id/role` with `{ role: "admin" }`
- **THEN** the system SHALL update the user's role and return the updated user JSON
- **AND** the role SHALL be one of: buyer, artist, admin

#### Scenario: Invalid role rejected

- **WHEN** an admin calls `PATCH /api/admin/users/:id/role` with an invalid role
- **THEN** the system SHALL return 422 with an error message

### Requirement: Admin Overview UI

The system SHALL display a platform overview at `/admin` with stat cards and a recent activity section.

#### Scenario: Overview loads with stats

- **WHEN** an admin navigates to `/admin`
- **THEN** the system SHALL fetch `GET /api/admin/stats` and display stat cards: Total Artists, Total Artworks, Active Auctions, Revenue (formatted USD), Total Users
- **AND** the stats SHALL refresh on each page load

### Requirement: Admin Artist Management UI

The system SHALL display a searchable table of artists at `/admin/artists` with suspend/unsuspend actions.

#### Scenario: Artist table loads

- **WHEN** an admin navigates to `/admin/artists`
- **THEN** the system SHALL fetch `GET /api/admin/artists` and display a table with columns: Name, Nationality, Artworks, Stripe Status, Suspended, Joined

#### Scenario: Suspend artist from table

- **WHEN** an admin clicks "Suspend" on an active artist row
- **THEN** the system SHALL show a confirmation dialog, and on confirm, call `PATCH /api/admin/artists/:id/suspend` and update the row

### Requirement: Admin Artwork Moderation UI

The system SHALL display a filterable table of artworks at `/admin/artworks` with force-archive action.

#### Scenario: Artwork table loads with filters

- **WHEN** an admin navigates to `/admin/artworks`
- **THEN** the system SHALL display filter buttons (All, Draft, Listed, Sold, Archived) and a table with columns: Title, Artist, Status, Mode, Price, Created

#### Scenario: Force-archive from table

- **WHEN** an admin clicks "Archive" on any artwork row
- **THEN** the system SHALL show a confirmation dialog, and on confirm, call `POST /api/admin/artworks/:id/force-archive` and update the row status

### Requirement: Admin Auction Monitor UI

The system SHALL display a live view of active auctions at `/admin/auctions` that auto-refreshes.

#### Scenario: Auction monitor loads

- **WHEN** an admin navigates to `/admin/auctions`
- **THEN** the system SHALL fetch `GET /api/admin/auctions` and display a table with: Title, Artist, Mode, Price, Status
- **AND** the table SHALL auto-refresh every 5 seconds

### Requirement: Admin User Management UI

The system SHALL display a table of users at `/admin/users` with role management.

#### Scenario: User table loads

- **WHEN** an admin navigates to `/admin/users`
- **THEN** the system SHALL fetch `GET /api/admin/users` and display a table with: Email, Role, Joined

#### Scenario: Change user role

- **WHEN** an admin selects a new role from a dropdown on a user row
- **THEN** the system SHALL show a confirmation dialog, and on confirm, call `PATCH /api/admin/users/:id/role` and update the row

### Requirement: Admin Auth Guard

The system SHALL protect all `/admin/*` routes. Only users with `role: "admin"` SHALL access admin views.

#### Scenario: Non-admin redirected

- **WHEN** a non-admin user navigates to any `/admin/*` route
- **THEN** the system SHALL redirect to `/`

#### Scenario: Admin granted access

- **WHEN** an admin user navigates to `/admin`
- **THEN** the system SHALL render the admin layout and overview
