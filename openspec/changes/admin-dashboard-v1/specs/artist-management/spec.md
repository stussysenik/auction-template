# artist-management

Delta spec — adds force-archive and artist suspend/unsuspend capabilities for admin users.

---

## ADDED Requirements

### Requirement: Artist Suspension

The system SHALL support suspending artists via a `suspended` boolean field on the Artist model. Suspended artists' artworks SHALL be hidden from public listings.

#### Scenario: Suspended artist's artworks hidden

- **WHEN** a visitor browses the public gallery or searches artworks
- **THEN** artworks belonging to suspended artists SHALL NOT appear in results

#### Scenario: Suspended artist can still access dashboard

- **WHEN** a suspended artist navigates to their dashboard
- **THEN** the system SHALL render the dashboard with a banner: "Your account has been suspended. Contact support."

### Requirement: Force-Archive Artwork

The system SHALL allow admins to force-archive any artwork regardless of its current status, bypassing the normal lifecycle constraints.

#### Scenario: Admin force-archives a listed artwork

- **WHEN** an admin calls `POST /api/admin/artworks/:id/force-archive` on a listed artwork
- **THEN** the artwork status SHALL change to `archived`

#### Scenario: Admin force-archives a draft artwork

- **WHEN** an admin calls `POST /api/admin/artworks/:id/force-archive` on a draft artwork
- **THEN** the artwork status SHALL change to `archived`
