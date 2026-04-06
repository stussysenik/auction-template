## ADDED Requirements

### Requirement: Artists index page
The system SHALL render a page at `/artists` displaying a grid of all artists. The grid MUST reuse the GalleryGrid layout component with artist cards instead of artwork cards.

#### Scenario: User visits artists page
- **WHEN** a user navigates to `/artists`
- **THEN** the system displays a grid of artist cards fetched from `GET /api/artists`

#### Scenario: Artist card content
- **WHEN** the artists grid renders
- **THEN** each card MUST display the artist name, artwork count, and a profile image or placeholder initial

#### Scenario: Artist card navigation
- **WHEN** a user clicks an artist card
- **THEN** the system navigates to `/artists/:slug`

### Requirement: Mock data fallback for artists
The system SHALL fall back to mock artist data when the API is unavailable, displaying at least MillerScottie as the example artist.

#### Scenario: API unavailable
- **WHEN** the `/api/artists` call fails
- **THEN** the system displays mock artist data with MillerScottie profile

### Requirement: Empty state
The system SHALL display an empty state message when no artists exist.

#### Scenario: No artists registered
- **WHEN** the API returns an empty artist list
- **THEN** the system displays "No artists yet" with appropriate styling
