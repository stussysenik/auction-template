# storefront-ui

Delta spec — gallery grid fix, status badge redesign, mobile polish.

---

## ADDED Requirements

### Requirement: Gallery Grid Centering

The system SHALL center items in the gallery grid's last row when items do not fill all columns. No empty cell gaps SHALL be visible.

#### Scenario: Incomplete last row centered

- **WHEN** the gallery displays 5 items in a 3-column grid
- **THEN** the last row's 2 items SHALL be centered horizontally
- **AND** no empty cell gap SHALL appear in the bottom-right

#### Scenario: Cards constrained to max width

- **WHEN** the grid has fewer items than columns (e.g., 2 items on a wide desktop)
- **THEN** each card SHALL NOT exceed 400px width to prevent excessive stretching

### Requirement: Editorial Status Badges

The system SHALL display artwork status with an editorial typographic treatment instead of solid-color pill badges.

#### Scenario: Live status indicator

- **WHEN** an artwork has status "active" (live auction)
- **THEN** the system SHALL display a small pulsing red circle (6px) and "Live" text in italic, positioned top-left of the card image

#### Scenario: Upcoming status indicator

- **WHEN** an artwork has status "upcoming"
- **THEN** the system SHALL display "Upcoming" in a subtle outlined pill with `--color-text-secondary` text and border

#### Scenario: Sold status indicator

- **WHEN** an artwork has status "sold"
- **THEN** the system SHALL apply a semi-transparent overlay on the artwork image with "Sold" centered in the overlay

### Requirement: Mobile Gallery Polish

The system SHALL render the gallery without layout issues at all viewport widths from 320px upward.

#### Scenario: Gallery title scales responsively

- **WHEN** the gallery page renders on a mobile viewport (< 640px)
- **THEN** the gallery title SHALL use `clamp()` for responsive font sizing
- **AND** no horizontal overflow SHALL occur

#### Scenario: Navigation fits on mobile

- **WHEN** the navigation renders on a viewport < 640px
- **THEN** all nav links SHALL be accessible without horizontal scrolling
- **AND** touch targets SHALL be at least 44px
