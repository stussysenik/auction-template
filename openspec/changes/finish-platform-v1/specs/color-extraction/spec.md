# color-extraction (delta)

Modifications to the color extraction pipeline for seed data integration.

**Capability**: `color-extraction`
**Service**: Ruby on Rails 8

---

## MODIFIED Requirements

### Requirement: Color Extraction Pipeline

#### Scenario: Extraction runs on seed data images

- **WHEN** the seed script triggers color extraction on artwork images stored in `auction-items-images/`
- **THEN** the pipeline SHALL process each image regardless of format (JPEG, PNG)
- **AND** SHALL produce 32 color records per artwork
- **AND** SHALL complete within the 5-second budget per image
- **AND** the resulting colors SHALL be visible via `GET /api/artworks/:id/colors`
