# design-system

Delta spec — adds heading font token, Playfair Display loading, gallery grid centering.

---

## ADDED Requirements

### Requirement: Heading Font Token

The system SHALL define a `--font-family-heading` CSS custom property that defaults to the system sans-serif stack. Headings (h1-h6) SHALL use `--font-family-heading` instead of `--font-family`. This allows headings to use a different typeface from body text.

#### Scenario: Default heading font matches body

- **WHEN** no theme override is active
- **THEN** `--font-family-heading` SHALL resolve to the same system sans-serif stack as `--font-family`

#### Scenario: Serif heading font applied

- **WHEN** the admin selects "Serif" heading font
- **THEN** `--font-family-heading` SHALL resolve to `"Playfair Display", Georgia, "Times New Roman", serif`
- **AND** all h1-h6 elements SHALL render in the serif typeface

### Requirement: Google Fonts Loading

The system SHALL load Playfair Display from Google Fonts with `font-display: swap` to prevent Flash of Invisible Text.

#### Scenario: Font loads without blocking render

- **WHEN** the application loads
- **THEN** the Playfair Display font SHALL be loaded via a `<link>` tag with `font-display: swap`
- **AND** text SHALL render immediately in the fallback font, swapping to Playfair Display once loaded
