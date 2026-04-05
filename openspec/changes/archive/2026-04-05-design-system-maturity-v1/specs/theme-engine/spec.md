# theme-engine

Runtime theme loading system for white-label storefronts. Artists define custom themes as JSON files with CSS custom property overrides. The system ships with three built-in themes and supports live preview in Storybook.

**Capability**: `theme-engine`
**Service**: React PWA (packages/ui)

---

## ADDED Requirements

### Requirement: Theme JSON Schema

The system SHALL define a theme as a JSON object with the following shape: `name` (string, required), `description` (string, optional), and `tokens` (object mapping CSS custom property names to string values, required). Token keys MUST start with `--`. The system SHALL validate theme JSON before applying it.

#### Scenario: Valid theme loaded

- **WHEN** the system loads a theme JSON file with a valid `name` and at least one token in `tokens`
- **THEN** the system SHALL parse the JSON and prepare the token overrides for application

#### Scenario: Invalid theme rejected

- **WHEN** the system attempts to load a theme JSON with missing `name`, missing `tokens`, or tokens with keys that don't start with `--`
- **THEN** the system SHALL log a warning and fall back to the default theme without crashing

### Requirement: Built-in Themes

The system SHALL ship with three built-in themes: "Default" (B&W MOMA-clean), "Warm Gallery" (earth tones), and "Dark Mode" (dark background with light text). Each theme SHALL be a JSON file in `packages/ui/src/themes/`.

#### Scenario: Default theme applied on load

- **WHEN** the application loads without a theme override
- **THEN** the default B&W theme SHALL be active with `--color-bg: #FFFFFF` and `--color-text: #000000`

#### Scenario: Warm Gallery theme applied

- **WHEN** the "Warm Gallery" theme is selected
- **THEN** the system SHALL apply warm earth tones: cream background, dark brown text, saddle brown accent

#### Scenario: Dark Mode theme applied

- **WHEN** the "Dark Mode" theme is selected
- **THEN** the system SHALL apply dark tones: near-black background, off-white text, bright accent

### Requirement: useTheme Hook

The system SHALL provide a `useTheme` React hook that manages the current theme state. The hook SHALL return the current theme name, a function to apply a theme by name or JSON object, and the list of available built-in themes.

#### Scenario: Apply theme by name

- **WHEN** `applyTheme("dark-mode")` is called
- **THEN** the hook SHALL look up the built-in theme by name, set the token overrides on the theme container element, and update the current theme state

#### Scenario: Apply custom theme JSON

- **WHEN** `applyTheme(customThemeJson)` is called with a valid theme object
- **THEN** the hook SHALL validate the theme, apply its token overrides, and update the current theme state

### Requirement: ThemeProvider Component

The system SHALL provide a `<ThemeProvider>` component that wraps its children in a `<div>` with CSS custom property overrides applied as inline styles. The provider SHALL accept a `theme` prop (theme name or object) and apply the corresponding token values.

#### Scenario: ThemeProvider applies tokens

- **WHEN** a `<ThemeProvider theme="warm-gallery">` wraps a component tree
- **THEN** the wrapper div SHALL have inline style properties for each token override
- **AND** all descendant components SHALL inherit the overridden token values via CSS cascade

### Requirement: Storybook Theme Preview

The system SHALL add a theme selector to the Storybook toolbar. The selector SHALL list all built-in themes. Selecting a theme SHALL wrap the story in a `<ThemeProvider>` with the selected theme.

#### Scenario: Theme switcher in Storybook toolbar

- **WHEN** a developer opens Storybook
- **THEN** the toolbar SHALL display a theme dropdown with options: "Default", "Warm Gallery", "Dark Mode"
- **AND** selecting a theme SHALL re-render the current story with the selected theme applied
