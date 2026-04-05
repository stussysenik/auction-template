# artist-management (delta)

Modifications to artist management for seed data creation and dashboard verification.

**Capability**: `artist-management`
**Service**: Ruby on Rails 8

---

## ADDED Requirements

### Requirement: Seed Data Pipeline

The system SHALL provide a `db/seeds.rb` script that creates sample data for development and demonstration. The seed script SHALL be idempotent — running it multiple times SHALL NOT create duplicate records.

#### Scenario: Seed creates artists and artworks

- **WHEN** `bin/rails db:seed` is executed
- **THEN** the system SHALL create at least 3 artist profiles with names, bios, and nationalities
- **AND** create at least 5 artwork records linked to the artists, each with title, medium, year, dimensions, starting price, and auction mode
- **AND** create `artwork_images` records referencing the 5 images in `auction-items-images/`
- **AND** create sample auctions in various states (draft, scheduled, active, closed)
- **AND** create sample users (1 admin, 1 artist per artist profile, 1 buyer)

#### Scenario: Seed runs color extraction on artwork images

- **WHEN** the seed script creates artworks with images
- **THEN** the system SHALL enqueue or run the color extraction pipeline for each artwork image
- **AND** each artwork SHALL have 32 `artwork_colors` records after seeding completes
- **AND** the color extraction SHALL complete without errors

#### Scenario: Seed is idempotent

- **WHEN** `bin/rails db:seed` is run twice in succession
- **THEN** no duplicate artist, artwork, or user records SHALL be created
- **AND** the second run SHALL complete without errors

---

### Requirement: Asset Documentation

The system SHALL maintain an `ASSETS.md` file in the `auction-items-images/` directory documenting each artwork image file.

#### Scenario: ASSETS.md documents all images

- **WHEN** the `ASSETS.md` file is read
- **THEN** it SHALL list each image file with: filename, dimensions (width x height), file size, a brief description, and the mapped artwork title from the seed data
- **AND** all 5 image files SHALL be documented