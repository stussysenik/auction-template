## Why

The admin theme settings page currently limits customization to three preset themes (Default, Warm Gallery, Dark Mode). White-label clients need to match their brand identity exactly — a fixed palette of three options is insufficient. An interactive color picker lets admins set their own accent, background, text, and border colors, turning the platform into a true white-label product without requiring code changes or JSON file edits.

## What Changes

- Add an interactive color picker component (hex input + visual swatch selector) to AdminThemeSettings
- Extend the "Custom" theme option so admins can override individual design tokens: accent, background, text, surface, and border colors
- Live-preview custom colors in the existing ThemeProvider preview panel
- Persist custom color overrides alongside existing theme settings in localStorage
- Add WCAG contrast-ratio checking that warns when text/background combinations fail AA compliance
- Expose custom theme export/import (JSON) so admins can share or back up their palette

## Capabilities

### New Capabilities
- `color-picker`: Interactive color selection UI with hex input, visual picker, contrast checking, and theme export/import

### Modified Capabilities
- `theme-engine`: Extend to support partial token overrides on top of built-in themes (custom colors layered over a base theme)

## Impact

- **UI**: New `ColorPicker` primitive component, updated `AdminThemeSettings` view, new contrast-check utility
- **Design tokens**: No schema changes — custom colors use existing `--color-*` CSS custom properties
- **State**: Extended localStorage schema adds `customColors` object to persisted settings
- **Dependencies**: No new runtime dependencies — color picker is built from scratch using native `<input type="color">` and canvas APIs
