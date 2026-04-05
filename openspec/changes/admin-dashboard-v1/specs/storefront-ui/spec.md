# storefront-ui

Delta spec — adds admin routes and navigation link for admin users.

---

## ADDED Requirements

### Requirement: Admin Route Registration

The system SHALL register admin routes under `/admin` in the React router, nested under `<RequireAdmin>` + `<AdminLayout>`.

#### Scenario: Admin routes registered

- **WHEN** the React application initializes its router
- **THEN** routes SHALL be registered for: `/admin` (overview), `/admin/artists`, `/admin/artworks`, `/admin/auctions`, `/admin/users`
- **AND** all admin routes SHALL be nested under a `<RequireAdmin>` guard

### Requirement: Navigation Admin Link

The system SHALL display an "Admin" link in the navigation bar when the current user has `role: "admin"`.

#### Scenario: Admin sees admin link

- **WHEN** an authenticated admin views any page
- **THEN** the navigation SHALL include an "Admin" link navigating to `/admin`

#### Scenario: Non-admin does not see admin link

- **WHEN** a non-admin user views any page
- **THEN** the navigation SHALL NOT include an "Admin" link
