# color-picker

Interactive color selection UI for the admin theme settings page. Allows admins to customize platform colors with live preview and accessibility checking.

**Capability**: `color-picker`
**Service**: React PWA (packages/ui)

---

## ADDED Requirements

### Requirement: Color Picker Component

The system SHALL provide a `ColorPicker` component that combines a native `<input type="color">` element with a hex text input field. The component SHALL accept a `value` (hex string), `onChange` callback, and `label` prop. The hex input SHALL validate input and only emit valid 6-digit hex colors.

#### Scenario: Select color via native picker

- **WHEN** the admin clicks the color swatch and selects a color from the native picker
- **THEN** the component SHALL emit the selected color as a `#RRGGBB` hex string via `onChange`

#### Scenario: Type hex value directly

- **WHEN** the admin types a valid 6-digit hex value (e.g., `FF5733`) into the text input
- **THEN** the component SHALL normalize it to `#FF5733` format and emit via `onChange`

#### Scenario: Invalid hex input

- **WHEN** the admin types an invalid hex value (e.g., `XYZ`, incomplete `#FF`)
- **THEN** the component SHALL NOT emit `onChange` and SHALL display the input with an error visual state

### Requirement: Custom Color Override Section

The AdminThemeSettings page SHALL display a "Custom Colors" section when a base theme is selected. The section SHALL contain ColorPicker instances for five tokens: accent (`--color-accent`), background (`--color-bg`), text (`--color-text`), surface (`--color-surface`), and border (`--color-border`). Each picker SHALL be pre-populated with the base theme's value for that token.

#### Scenario: Override accent color

- **WHEN** the admin selects a base theme and changes the accent color picker to `#E63946`
- **THEN** the live preview SHALL show the accent color as `#E63946` while all other colors remain from the base theme

#### Scenario: Reset individual color

- **WHEN** the admin clicks a reset button next to a color picker
- **THEN** that token SHALL revert to the base theme's default value
- **AND** the live preview SHALL update immediately

#### Scenario: Reset all custom colors

- **WHEN** the admin clicks "Reset All Colors"
- **THEN** all five token overrides SHALL be cleared
- **AND** the preview SHALL show the unmodified base theme

### Requirement: WCAG Contrast Checking

The system SHALL compute WCAG 2.1 contrast ratios for text-on-background and text-on-surface color pairings. The system SHALL display a pass/fail indicator next to each pairing using a 4.5:1 threshold for normal text (AA level).

#### Scenario: Passing contrast ratio

- **WHEN** the admin sets text color `#000000` on background `#FFFFFF`
- **THEN** the system SHALL display a "Pass" indicator with the computed ratio (21:1)

#### Scenario: Failing contrast ratio

- **WHEN** the admin sets text color `#AAAAAA` on background `#FFFFFF`
- **THEN** the system SHALL display a "Fail" warning with the computed ratio (2.32:1)

#### Scenario: Contrast updates live

- **WHEN** the admin changes any color that affects a text/background pairing
- **THEN** the contrast indicator SHALL recalculate and update immediately without requiring "Apply"

### Requirement: Custom Theme Persistence

The system SHALL persist custom color overrides in localStorage alongside existing theme settings. The stored format SHALL be `{ theme, headingFont, headingScale, customColors }` where `customColors` is either `null` (no overrides) or an object mapping CSS custom property names to hex values.

#### Scenario: Save custom colors

- **WHEN** the admin clicks "Apply Theme" with custom color overrides active
- **THEN** the system SHALL persist the overrides in localStorage under the existing `auction-theme-settings` key

#### Scenario: Restore custom colors on load

- **WHEN** the admin reloads the page after saving custom colors
- **THEN** the AdminThemeSettings SHALL restore all custom color overrides and display them in the pickers

#### Scenario: Switch base theme clears custom colors

- **WHEN** the admin switches from one base theme to another
- **THEN** custom color overrides SHALL be cleared and pickers SHALL show the new base theme's defaults

### Requirement: Theme Export

The system SHALL provide an "Export Theme" button that downloads the current theme (base + custom overrides) as a JSON file. The exported JSON SHALL conform to the existing Theme schema: `{ name, description, tokens }`.

#### Scenario: Export custom theme

- **WHEN** the admin clicks "Export Theme" with custom overrides applied to "Dark Mode" base
- **THEN** the system SHALL download a JSON file named `custom-theme.json`
- **AND** the `tokens` object SHALL contain the merged result of base theme tokens and custom overrides

### Requirement: Theme Import

The system SHALL provide an "Import Theme" button that accepts a JSON file upload. The system SHALL validate the uploaded JSON against the Theme schema and apply its tokens as custom color overrides on the current base theme.

#### Scenario: Import valid theme

- **WHEN** the admin uploads a valid theme JSON file
- **THEN** the system SHALL extract token values for the five customizable tokens and populate the color pickers
- **AND** the live preview SHALL update immediately

#### Scenario: Import invalid file

- **WHEN** the admin uploads a file that is not valid JSON or does not match the Theme schema
- **THEN** the system SHALL display an error message and make no changes to current settings
