# theme-engine

Delta spec for extending the theme engine to support partial token overrides.

**Capability**: `theme-engine`
**Service**: React PWA (packages/ui)

---

## MODIFIED Requirements

### Requirement: useTheme Hook

The system SHALL provide a `useTheme` React hook that manages the current theme state. The hook SHALL return the current theme name, a function to apply a theme by name or JSON object, the list of available built-in themes, and a function to apply partial token overrides on top of the current theme. When partial overrides are active, the hook SHALL merge them over the base theme's tokens before applying.

#### Scenario: Apply theme by name

- **WHEN** `applyTheme("dark-mode")` is called
- **THEN** the hook SHALL look up the built-in theme by name, set the token overrides on the theme container element, and update the current theme state

#### Scenario: Apply custom theme JSON

- **WHEN** `applyTheme(customThemeJson)` is called with a valid theme object
- **THEN** the hook SHALL validate the theme, apply its token overrides, and update the current theme state

#### Scenario: Apply partial token overrides

- **WHEN** `applyOverrides({ '--color-accent': '#E63946' })` is called while "dark-mode" theme is active
- **THEN** the hook SHALL merge the override with the dark-mode base tokens and apply the combined result
- **AND** the accent color SHALL be `#E63946` while all other tokens remain from dark-mode

#### Scenario: Clear overrides

- **WHEN** `applyOverrides(null)` is called
- **THEN** the hook SHALL remove all partial overrides and revert to the base theme's original tokens
