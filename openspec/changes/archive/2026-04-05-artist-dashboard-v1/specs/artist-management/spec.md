# artist-management

Delta spec for artist-management capability — adds artwork lifecycle transition endpoints and artist-scoped artwork listing including drafts.

---

## ADDED Requirements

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

### Requirement: Artist-Scoped Artwork Index

The system SHALL return all artworks for an artist (including drafts) when the requesting user is the owning artist. Public requests SHALL continue to see only `listed` artworks.

#### Scenario: Artist sees own drafts

- **WHEN** an authenticated artist calls `GET /api/artworks?artist_id={their_artist_id}` and the requesting user is that artist
- **THEN** the system SHALL return all artworks for that artist regardless of status (draft, listed, sold, archived)

#### Scenario: Public user sees only listed artworks

- **WHEN** an unauthenticated user or a non-owning authenticated user calls `GET /api/artworks?artist_id={artist_id}`
- **THEN** the system SHALL return only artworks with status `listed`
