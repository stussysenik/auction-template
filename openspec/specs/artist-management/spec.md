# artist-management

Rails CRUD for artist profiles and artwork listings. Covers artist onboarding, artwork creation with rich metadata, image asset management, and an artist self-service dashboard. Designed for progressive artist autonomy — artists manage their own presence on the platform without admin intervention.

**Capability**: `artist-management`
**Service**: Ruby on Rails 8
**Database ownership**: `artists`, `artworks`, `artwork_images`, `artwork_colors` tables

---

## ADDED Requirements

### Requirement: Artist Profile

The system SHALL maintain artist profiles containing: name (required), bio (optional, max 2000 characters), nationality (required, ISO 3166-1 alpha-2 country code), profile image (optional), and Stripe Connect account status. Each artist profile MUST be associated with exactly one authenticated user account. The system SHALL NOT allow duplicate artist profiles for the same user.

#### Scenario: Artist creates profile

- **WHEN** an authenticated user without an existing artist profile submits a profile creation form with at least a name and nationality
- **THEN** the system SHALL create an `artists` record linked to the user, store all provided fields, set `stripe_connect_status` to `pending`, and redirect the user to their new artist dashboard.

#### Scenario: Artist edits profile

- **WHEN** an authenticated artist submits an update to their profile with modified fields
- **THEN** the system SHALL validate all fields against their constraints (name present, bio within 2000 characters, nationality is valid ISO code), persist the changes, and display the updated profile with a success confirmation.

#### Scenario: Profile displayed on storefront

- **WHEN** a visitor navigates to an artist's public storefront page
- **THEN** the system SHALL render the artist's name, bio, nationality (displayed as full country name), profile image (or a default placeholder if none uploaded), and a grid of their active artwork listings sorted by most recently listed first.

---

### Requirement: Artwork Listing

The system SHALL allow artists to create artwork listings containing: title (required, max 200 characters), description (optional, max 5000 characters), images (at least one required), medium (required), year created (required, four-digit year), dimensions (required, width x height in centimeters), starting price (required, positive integer in cents), and auction mode selection (required, one of: `timed`, `live_drop`, `open_bidding`, `fixed_price`). Each artwork MUST belong to exactly one artist.

#### Scenario: Artist creates listing

- **WHEN** an authenticated artist submits a new artwork listing form with all required fields populated
- **THEN** the system SHALL create an `artworks` record in `draft` status linked to the artist, store all metadata fields, and redirect the artist to the artwork detail edit page where they can upload images and review before publishing.

#### Scenario: Artist uploads images

- **WHEN** an authenticated artist adds one or more images to a draft artwork listing
- **THEN** the system SHALL process each image through the image management pipeline (REQ-AM-004), create `artwork_images` records ordered by upload sequence, and designate the first uploaded image as the primary display image.

#### Scenario: Artist selects auction mode

- **WHEN** an authenticated artist selects an auction mode for an artwork listing
- **THEN** the system SHALL validate that the selected mode is one of the four supported types, store the mode on the artwork record, and display mode-specific configuration fields (duration for timed, inventory count for live drop and fixed price, no additional fields for open bidding).

#### Scenario: Listing goes live

- **WHEN** an authenticated artist publishes a draft artwork listing that has at least one image, all required metadata fields, and a selected auction mode
- **THEN** the system SHALL transition the artwork status from `draft` to `listed`, make the artwork visible on the public storefront, and emit an event to the auction engine to create the corresponding auction record.

---

### Requirement: Artwork Metadata

The system SHALL store and display artwork metadata including: medium (free-text with suggested values: oil, acrylic, watercolor, mixed media, digital, photography, sculpture, print, ink, charcoal), nationality of the artist (inherited from artist profile), year created (four-digit integer between 1000 and current year), dimensions (width and height in centimeters as positive decimals), and an extracted color palette of up to 32 dominant colors stored as CIELAB values. Metadata MUST be indexed for filtering and search.

#### Scenario: Metadata displayed on detail page

- **WHEN** a visitor navigates to an artwork detail page
- **THEN** the system SHALL render the artwork's title, description, medium, artist name and nationality, year created, formatted dimensions (e.g., "120 x 80 cm"), starting price, and the extracted 32-color palette as a visual swatch grid.

#### Scenario: Filterable by medium

- **WHEN** a visitor applies a medium filter on the gallery or search page
- **THEN** the system SHALL return only artworks whose medium field matches the selected filter value, maintain the filter state in the URL query parameters for shareability, and display the active filter with a clear/remove option.

#### Scenario: Filterable by year

- **WHEN** a visitor applies a year range filter on the gallery or search page
- **THEN** the system SHALL return only artworks whose year created falls within the specified range (inclusive), support both single-year and range selections, and combine with any other active filters using AND logic.

---

### Requirement: Image Management

The system SHALL handle artwork image upload, optimization, and delivery. Uploaded images MUST be converted to WebP format. The system SHALL generate responsive variants at widths: 320px, 640px, 1024px, 1920px (maintaining aspect ratio). A square thumbnail (400x400px, center-cropped) SHALL be generated for gallery grid display. All processed images MUST be served via CDN with cache headers set to at least 1 year for immutable assets.

#### Scenario: Image uploaded and optimized

- **WHEN** an artist uploads a JPEG, PNG, or WebP image file not exceeding 20MB
- **THEN** the system SHALL accept the upload, convert it to WebP format (quality 85), generate all responsive size variants and the square thumbnail, store originals and variants in object storage, and return CDN URLs for each variant within 10 seconds of upload.

#### Scenario: Multiple images per artwork

- **WHEN** an artist uploads additional images to an artwork listing that already has images
- **THEN** the system SHALL process each new image identically to the first, append new `artwork_images` records with incrementing position values, and allow the artist to reorder images via drag-and-drop (persisting the new position order).

#### Scenario: Thumbnail generation

- **WHEN** any artwork image is processed through the optimization pipeline
- **THEN** the system SHALL generate a 400x400px center-cropped WebP thumbnail, store it as a distinct variant linked to the `artwork_images` record, and use this thumbnail exclusively in gallery grid views and search results to minimize page weight.

---

### Requirement: Artist Dashboard

The system SHALL provide authenticated artists with a dashboard view displaying: count of active listings, count of ongoing auctions (with real-time status), sales history (completed transactions with date, artwork title, sale price, buyer anonymized), total lifetime revenue (sum of all completed sales in artist's payout currency), and pending payouts (Stripe Connect transfers not yet deposited). Dashboard data MUST refresh on page load and SHALL support real-time updates for ongoing auction counts via WebSocket.

#### Scenario: Dashboard loads with stats

- **WHEN** an authenticated artist navigates to their dashboard
- **THEN** the system SHALL query and display: the number of artworks in `listed` status, the number of auctions in `active` or `closing` state, total completed sales count, total lifetime revenue formatted in the artist's currency, and the sum of pending Stripe Connect payouts, all within 500ms of page load.

#### Scenario: Artist views sales history

- **WHEN** an authenticated artist navigates to the sales history section of their dashboard
- **THEN** the system SHALL display a paginated list (20 per page) of completed transactions sorted by date descending, each showing: artwork title (linked to the artwork page), sale date, final sale price, and an anonymized buyer identifier (first 4 characters of buyer username).

#### Scenario: Artist sees pending payouts

- **WHEN** an authenticated artist views the pending payouts section of their dashboard
- **THEN** the system SHALL query the Stripe Connect API for the artist's connected account, display all pending transfers with: amount, expected arrival date, and associated artwork title, and show a total pending amount at the top of the section.

---

### Requirement: Artwork Publish Transition

The system SHALL provide a `POST /api/artworks/:id/publish` endpoint that transitions an artwork from `draft` to `listed` status. The endpoint SHALL validate that the artwork has at least one image, all required metadata fields are present, and an auction mode is selected before allowing the transition.

#### Scenario: Publish a valid draft artwork

- **WHEN** an authenticated artist calls `POST /api/artworks/:id/publish` for a draft artwork they own that has at least one image, all required fields (title, medium, year, dimensions, starting_price_cents), and an auction_mode set
- **THEN** the system SHALL update the artwork's status from `draft` to `listed`
- **AND** SHALL return the updated artwork JSON with status 200
- **AND** SHALL emit an `artwork:listed` event to Redis pub/sub for downstream consumers

#### Scenario: Publish fails for incomplete artwork

- **WHEN** an authenticated artist calls `POST /api/artworks/:id/publish` for a draft artwork missing required fields or images
- **THEN** the system SHALL return status 422 with an errors array listing each missing requirement (e.g., "At least one image is required", "Auction mode must be selected")
- **AND** the artwork's status SHALL remain `draft`

#### Scenario: Publish fails for non-draft artwork

- **WHEN** an authenticated artist calls `POST /api/artworks/:id/publish` for an artwork with status other than `draft`
- **THEN** the system SHALL return status 422 with error "Only draft artworks can be published"

#### Scenario: Publish forbidden for non-owner

- **WHEN** an authenticated user who is not the artwork's owning artist calls `POST /api/artworks/:id/publish`
- **THEN** the system SHALL return status 403

---

### Requirement: Artwork Archive Transition

The system SHALL provide a `POST /api/artworks/:id/archive` endpoint that transitions an artwork from `listed` to `archived` status. Archiving removes the artwork from the public storefront but preserves all data.

#### Scenario: Archive a listed artwork

- **WHEN** an authenticated artist calls `POST /api/artworks/:id/archive` for a listed artwork they own
- **THEN** the system SHALL update the artwork's status from `listed` to `archived`
- **AND** SHALL return the updated artwork JSON with status 200

#### Scenario: Archive fails for non-listed artwork

- **WHEN** an authenticated artist calls `POST /api/artworks/:id/archive` for an artwork with status other than `listed`
- **THEN** the system SHALL return status 422 with error "Only listed artworks can be archived"

#### Scenario: Archive forbidden for non-owner

- **WHEN** an authenticated user who is not the artwork's owning artist calls `POST /api/artworks/:id/archive`
- **THEN** the system SHALL return status 403

---

### Requirement: Artist-Scoped Artwork Index

The system SHALL return all artworks for an artist (including drafts) when the requesting user is the owning artist. Public requests SHALL continue to see only `listed` artworks.

#### Scenario: Artist sees own drafts

- **WHEN** an authenticated artist calls `GET /api/artworks?artist_id={their_artist_id}` and the requesting user is that artist
- **THEN** the system SHALL return all artworks for that artist regardless of status (draft, listed, sold, archived)

#### Scenario: Public user sees only listed artworks

- **WHEN** an unauthenticated user or a non-owning authenticated user calls `GET /api/artworks?artist_id={artist_id}`
- **THEN** the system SHALL return only artworks with status `listed`
