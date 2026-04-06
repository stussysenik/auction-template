## MODIFIED Requirements

### Requirement: Dashboard pages render with mock data
The dashboard pages (Overview, Artworks, Create, Edit, Profile) SHALL render with mock data when the API is unavailable. Each page MUST display realistic content using the mock data layer instead of showing error states or empty screens.

#### Scenario: Dashboard overview without backend
- **WHEN** an artist visits `/dashboard` and the API is unreachable
- **THEN** the system displays mock stat cards (total sales, active auctions, artworks, revenue) with realistic values

#### Scenario: Artwork management without backend
- **WHEN** an artist visits `/dashboard/artworks` and the API is unreachable
- **THEN** the system displays a list of mock artworks with titles, statuses, and thumbnails

#### Scenario: Profile editor without backend
- **WHEN** an artist visits `/dashboard/profile` and the API is unreachable
- **THEN** the system pre-populates the form with mock artist profile data

### Requirement: Admin pages render with mock data
The admin pages (Overview, Artists, Artworks, Auctions, Users) SHALL render with mock data when the API is unavailable. Tables MUST be populated with realistic entries.

#### Scenario: Admin overview without backend
- **WHEN** an admin visits `/admin` and the API is unreachable
- **THEN** the system displays mock stats (total artists, artworks, active auctions, revenue, users)

#### Scenario: Admin artists table without backend
- **WHEN** an admin visits `/admin/artists` and the API is unreachable
- **THEN** the system displays a table of mock artists with names, statuses, and artwork counts

#### Scenario: Admin artworks table without backend
- **WHEN** an admin visits `/admin/artworks` and the API is unreachable
- **THEN** the system displays a filterable table of mock artworks with status badges

### Requirement: Layout border alignment
All page layouts SHALL align 1px borders on the Glyph token grid. The navigation bottom border, grid borders, card borders, sidebar borders, and content section borders MUST form continuous visual lines across the viewport.

#### Scenario: Navigation to grid continuity
- **WHEN** the gallery page renders with navigation and artwork grid
- **THEN** the navigation bottom border and the grid top border form one continuous line

#### Scenario: Sidebar to content alignment
- **WHEN** the dashboard renders at desktop width with sidebar
- **THEN** the sidebar right border aligns with content section borders vertically
