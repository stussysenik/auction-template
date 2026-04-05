# design-system (delta)

Modifications to the design system for white-label theme override verification and hardcoded value elimination.

**Capability**: `design-system`
**Service**: React (Vite) PWA

---

## ADDED Requirements

### Requirement: Inverted Theme Override

The system SHALL ship with an `inverted` theme defined in `tokens/theme-inverted.css` that inverts the default black-and-white color scheme. This theme proves that the white-label token system works without modifying any component code.

#### Scenario: Inverted theme file exists and overrides tokens

- **WHEN** the file `tokens/theme-inverted.css` is loaded and `[data-theme="inverted"]` is set on the `<html>` element
- **THEN** `--color-surface` SHALL resolve to `#000000` (black background)
- **AND** `--color-on-surface` SHALL resolve to `#ffffff` (white text)
- **AND** `--color-border` SHALL resolve to `#333333`
- **AND** `--color-accent` SHALL resolve to `#ffffff`
- **AND** all components SHALL immediately reflect the inverted colors without JavaScript recalculation

#### Scenario: Theme switching is instantaneous

- **WHEN** a theme is applied by setting or removing the `data-theme` attribute
- **THEN** all components SHALL reflect the new token values within a single browser repaint
- **AND** the transition SHALL use `transition: background-color 200ms, color 200ms` on the root element
- **AND** no component SHALL retain visual values from the previous theme after the transition completes

---

### Requirement: Hardcoded Value Elimination

No component CSS module file (`.module.css` in `src/components/`, `src/primitives/`, or `src/views/`) SHALL contain hardcoded hex color values (`#` followed by 3-8 hex digits) or hardcoded pixel-based spacing values outside of `var()` references. This SHALL be verified by a linting check.

#### Scenario: CSS audit finds no hardcoded colors

- **WHEN** a grep for `#[0-9a-fA-F]{3,8}` is run against all component `.module.css` files (excluding `tokens/` directory)
- **THEN** zero matches SHALL be found
- **AND** all color values SHALL reference `var(--color-*)` tokens

#### Scenario: CSS audit finds no hardcoded spacing

- **WHEN** a grep for raw pixel spacing (e.g., `margin: 16px`, `padding: 8px`) is run against all component `.module.css` files (excluding `tokens/` directory)
- **THEN** zero matches SHALL be found
- **AND** all spacing values SHALL reference `var(--space-*)` tokens or use `calc()` with token references