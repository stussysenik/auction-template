# artist-dashboard-ui

React views for artist self-service: stats overview, artwork management, listing creation, sales history, and profile editing. All views are protected by authentication and require the user to have an artist role.

**Capability**: `artist-dashboard-ui`
**Service**: React PWA (packages/ui)

---

## ADDED Requirements

### Requirement: Dashboard Layout

The system SHALL provide a `DashboardLayout` component that wraps all `/dashboard/*` routes. The layout SHALL contain a sidebar navigation with links to: Overview, Artworks, and Profile. On viewports below 768px, the sidebar SHALL collapse to a horizontal top navigation bar. The layout SHALL use CSS Grid with `grid-template-columns: auto 1fr` on desktop and `grid-template-rows: auto 1fr` on mobile.

#### Scenario: Dashboard layout renders on desktop

- **WHEN** an authenticated artist navigates to any `/dashboard/*` route on a viewport >= 768px
- **THEN** the system SHALL render a sidebar on the left containing navigation links (Overview, Artworks, Profile) and the main content area on the right
- **AND** the sidebar SHALL have a fixed width defined by the `--dashboard-sidebar-width` token (default 240px)
- **AND** the currently active route link SHALL have a visual indicator using `--color-text` with full opacity while inactive links use `--color-text-secondary`

#### Scenario: Dashboard layout collapses on mobile

- **WHEN** an authenticated artist navigates to any `/dashboard/*` route on a viewport < 768px
- **THEN** the sidebar SHALL collapse to a horizontal navigation bar above the content
- **AND** the navigation links SHALL be displayed inline with equal spacing
- **AND** no horizontal scroll SHALL occur

### Requirement: Dashboard Overview

The system SHALL display a stats overview page at `/dashboard` showing: active listings count, ongoing auctions count, total lifetime revenue (formatted in USD), and total completed sales count. Below the stats, the system SHALL display the 5 most recent completed sales.

#### Scenario: Overview loads with stats

- **WHEN** an authenticated artist navigates to `/dashboard`
- **THEN** the system SHALL fetch `GET /api/dashboard` and render four stat cards: "Active Listings" (count), "Ongoing Auctions" (count), "Revenue" (formatted as currency), and "Sales" (count)
- **AND** each stat card SHALL display the label in `--font-size-sm` and the value in `--font-size-xl`
- **AND** the stats SHALL be arranged in a 2x2 grid on mobile and a single row on desktop

#### Scenario: Recent sales display

- **WHEN** the dashboard overview loads and there are completed sales
- **THEN** the system SHALL display a "Recent Sales" section below the stats showing the 5 most recent sales
- **AND** each sale entry SHALL show: artwork title, sale date (relative format, e.g., "3 days ago"), and amount (formatted as currency)

#### Scenario: Empty state for new artist

- **WHEN** an authenticated artist with zero artworks and zero sales navigates to `/dashboard`
- **THEN** all stat cards SHALL display "0" for counts and "$0.00" for revenue
- **AND** the recent sales section SHALL display "No sales yet" with a link to "Create your first listing"

### Requirement: Artwork Management List

The system SHALL display a paginated list of the artist's artworks at `/dashboard/artworks` with status filters. Artists SHALL be able to publish drafts, archive listings, and navigate to edit any artwork.

#### Scenario: Artwork list loads with filters

- **WHEN** an authenticated artist navigates to `/dashboard/artworks`
- **THEN** the system SHALL fetch `GET /api/artworks?artist_id={artistId}` and render a list of artworks
- **AND** filter buttons SHALL be displayed for: "All", "Draft", "Listed", "Sold", "Archived"
- **AND** the default filter SHALL be "All"
- **AND** each artwork row SHALL display: thumbnail (first image), title, status badge, starting price, and action buttons

#### Scenario: Filter artworks by status

- **WHEN** an artist selects a status filter (e.g., "Draft")
- **THEN** the artwork list SHALL update to show only artworks matching the selected status
- **AND** the active filter button SHALL be visually distinguished using `--color-text` background with `--color-bg` text

#### Scenario: Publish a draft artwork

- **WHEN** an artist clicks "Publish" on a draft artwork that has at least one image and all required fields
- **THEN** the system SHALL call `POST /api/artworks/:id/publish`
- **AND** on success, the artwork's status badge SHALL update to "Listed" without a full page reload
- **AND** the publish button SHALL show a loading state during the request

#### Scenario: Archive a listed artwork

- **WHEN** an artist clicks "Archive" on a listed artwork
- **THEN** the system SHALL call `POST /api/artworks/:id/archive`
- **AND** on success, the artwork's status badge SHALL update to "Archived"

### Requirement: Artwork Creation Form

The system SHALL provide an artwork creation form at `/dashboard/artworks/new` with fields for all artwork metadata, image URLs, and auction mode selection. The form SHALL validate required fields before submission.

#### Scenario: Form renders with all fields

- **WHEN** an authenticated artist navigates to `/dashboard/artworks/new`
- **THEN** the system SHALL render a form with fields: title (text, required), description (textarea, optional), medium (select with suggested values, required), year (number, required), dimensions (width x height inputs, required), starting price (currency input in cents, required), and image URL (text input, at least one required)

#### Scenario: Auction mode selection

- **WHEN** an artist selects an auction mode from the mode selector
- **THEN** the system SHALL display mode-specific configuration fields:
- **AND** for "Timed": duration input (minutes)
- **AND** for "Live Drop": inventory count input
- **AND** for "Fixed Price": inventory count input
- **AND** for "Open Bidding": no additional fields (text: "You'll close this auction manually")

#### Scenario: Form validation on submit

- **WHEN** an artist submits the creation form with missing required fields
- **THEN** the system SHALL display inline validation errors next to each invalid field
- **AND** the form SHALL NOT submit the API request
- **AND** the first invalid field SHALL receive focus

#### Scenario: Successful artwork creation

- **WHEN** an artist submits a valid creation form
- **THEN** the system SHALL call `POST /api/artworks` with the form data
- **AND** on success, the system SHALL redirect to `/dashboard/artworks` with a success message
- **AND** the new artwork SHALL appear in the list with "Draft" status

### Requirement: Artwork Edit Form

The system SHALL provide an artwork edit form at `/dashboard/artworks/:id/edit` pre-populated with the artwork's current data. Only the owning artist SHALL be able to access this form.

#### Scenario: Edit form loads with current data

- **WHEN** an authenticated artist navigates to `/dashboard/artworks/:id/edit` for an artwork they own
- **THEN** the system SHALL fetch `GET /api/artworks/:id` and populate all form fields with the artwork's current values
- **AND** the form SHALL be identical in structure to the creation form

#### Scenario: Successful edit

- **WHEN** an artist modifies fields and submits the edit form
- **THEN** the system SHALL call `PATCH /api/artworks/:id` with the changed fields
- **AND** on success, the system SHALL redirect to `/dashboard/artworks` with a success message

#### Scenario: Non-owner access denied

- **WHEN** a user navigates to `/dashboard/artworks/:id/edit` for an artwork they do not own
- **THEN** the system SHALL redirect to `/dashboard` with an error message

### Requirement: Artist Profile Editor

The system SHALL provide a profile editing form at `/dashboard/profile` where artists can update their name, bio, nationality, and profile image URL.

#### Scenario: Profile form loads with current data

- **WHEN** an authenticated artist navigates to `/dashboard/profile`
- **THEN** the system SHALL fetch the artist's current profile data and populate: name (text, required), bio (textarea, max 2000 chars with character counter), nationality (select with ISO 3166-1 alpha-2 codes, required), and profile image URL (text input, optional)

#### Scenario: Profile update succeeds

- **WHEN** an artist modifies their profile and submits the form
- **THEN** the system SHALL call `PATCH /api/artists/:id` with the updated fields
- **AND** on success, display a "Profile updated" confirmation message
- **AND** the form SHALL remain on the profile page (no redirect)

### Requirement: Authentication Guard

The system SHALL protect all `/dashboard/*` routes with an authentication guard. Only authenticated users with an artist profile SHALL access dashboard views.

#### Scenario: Unauthenticated user visits dashboard

- **WHEN** an unauthenticated user navigates to any `/dashboard/*` route
- **THEN** the system SHALL redirect to `/` (gallery home)
- **AND** SHALL NOT render any dashboard content

#### Scenario: Authenticated non-artist visits dashboard

- **WHEN** an authenticated user without an artist profile navigates to `/dashboard`
- **THEN** the system SHALL display a message: "Create an artist profile to access the dashboard"
- **AND** SHALL provide a link or button to create an artist profile

#### Scenario: Authenticated artist visits dashboard

- **WHEN** an authenticated user with an artist profile navigates to `/dashboard`
- **THEN** the system SHALL render the dashboard layout and overview content
