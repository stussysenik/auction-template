# Color Extraction

32-color CIELAB K-means++ extraction pipeline for artwork images. Covers the full pipeline from image upload trigger through color clustering, storage, and palette visualization. CIELAB color space ensures perceptually uniform clustering that produces palettes matching human color perception.

## ADDED Requirements

### Requirement: Color Extraction Pipeline

System SHALL extract 32 dominant colors from artwork images using K-means++ clustering in CIELAB color space. Extraction MUST be triggered automatically upon image upload and SHALL complete within 5 seconds for images up to 4000x4000 pixels.

#### Scenario: Image uploaded triggers extraction

- **WHEN** an artist uploads an artwork image (JPEG, PNG, or WebP)
- **THEN** the system SHALL enqueue a background job to extract the color palette
- **AND** the extraction job MUST convert the image pixel data from sRGB to CIELAB color space
- **AND** run K-means++ clustering with k=32 on the CIELAB pixel data
- **AND** the extraction MUST begin within 10 seconds of the upload completing.

#### Scenario: 32 colors stored as hex and CIELAB values

- **WHEN** the K-means++ clustering completes with 32 converged centroids
- **THEN** the system SHALL convert each centroid from CIELAB back to sRGB hex representation
- **AND** store each color with its hex value (e.g., `#A3412F`), CIELAB L*, a*, b* values, percentage coverage (proportion of pixels in that cluster), and sort order (ranked by coverage descending)
- **AND** the total coverage percentages across all 32 colors MUST sum to 100%.

#### Scenario: Extraction completes within 5 seconds

- **WHEN** the extraction pipeline processes an image of 4000x4000 pixels or fewer
- **THEN** the full pipeline (read, convert, cluster, store) SHALL complete within 5 seconds wall-clock time
- **AND** if the image exceeds 4000x4000 pixels, the system SHALL downsample to 4000x4000 before extraction
- **AND** if extraction exceeds the 5-second budget, the system MUST log a performance warning with the actual duration and image dimensions.

---

### Requirement: Palette Storage

System SHALL store extracted colors in the `artwork_colors` table with hex value, CIELAB L/a/b values, percentage coverage, and sort order. Each artwork MUST have exactly 32 color records after successful extraction.

#### Scenario: Colors saved on extraction

- **WHEN** the extraction pipeline produces 32 color centroids for an artwork
- **THEN** the system SHALL insert 32 rows into the `artwork_colors` table
- **AND** each row MUST contain: `artwork_id`, `hex_value` (7-character string including `#`), `cielab_l` (float, 0-100), `cielab_a` (float, approximately -128 to 127), `cielab_b` (float, approximately -128 to 127), `coverage_percentage` (float, 0-100), and `sort_order` (integer, 1-32)
- **AND** the insertion MUST be wrapped in a database transaction to ensure atomicity.

#### Scenario: Colors retrievable per artwork

- **WHEN** a client requests the color palette for a specific artwork
- **THEN** the system SHALL return all 32 color records ordered by `sort_order` ascending
- **AND** each record MUST include hex value, CIELAB components, and coverage percentage
- **AND** the response time for palette retrieval MUST be under 50 milliseconds.

#### Scenario: Re-extraction overwrites previous

- **WHEN** an artist replaces an artwork's image with a new upload
- **THEN** the system SHALL delete all existing `artwork_colors` rows for that artwork
- **AND** run the extraction pipeline on the new image
- **AND** insert the new 32 color records
- **AND** the delete-and-insert MUST be performed within a single database transaction to prevent partial state.

---

### Requirement: Palette Visualization

System SHALL render the extracted palette as a horizontal color strip in the artwork detail view. The visualization provides buyers with an at-a-glance understanding of the artwork's color composition.

#### Scenario: Palette renders with 32 swatches

- **WHEN** a user views an artwork detail page for an artwork with a completed color extraction
- **THEN** the system SHALL render a horizontal strip containing 32 adjacent color swatches
- **AND** each swatch MUST display as a filled rectangle with the extracted hex color as its background
- **AND** the swatches MUST be rendered in sort order (highest coverage first, left to right)
- **AND** the strip MUST be full-width within its container with no gaps between swatches.

#### Scenario: Swatch size proportional to coverage percentage

- **WHEN** the palette strip is rendered
- **THEN** each swatch's width MUST be proportional to its coverage percentage relative to the total strip width
- **AND** a color with 10% coverage SHALL occupy 10% of the strip width
- **AND** the sum of all swatch widths MUST equal 100% of the strip container width
- **AND** swatches with coverage below 0.5% MUST still render with a minimum width of 2 pixels to remain visible.

#### Scenario: Hover shows hex value

- **WHEN** a user hovers over a color swatch in the palette strip
- **THEN** the system SHALL display a tooltip showing the hex value of that color (e.g., `#A3412F`)
- **AND** the tooltip MUST appear within 200 milliseconds of hover
- **AND** the tooltip MUST remain visible while the cursor is over the swatch
- **AND** the tooltip MUST disappear when the cursor leaves the swatch.
