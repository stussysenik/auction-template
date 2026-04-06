## 1. Utilities

- [x] 1.1 Create contrast-ratio utility (`packages/ui/src/lib/contrast.ts`) — relative luminance calculation + WCAG AA ratio check (4.5:1 threshold). Export `getContrastRatio(hex1, hex2)` and `meetsAA(hex1, hex2)` functions.
- [x] 1.2 Create hex validation utility (`packages/ui/src/lib/hex.ts`) — `isValidHex(str)`, `normalizeHex(str)` (ensure `#RRGGBB` format). Used by ColorPicker and import logic.

## 2. ColorPicker Component

- [x] 2.1 Create `ColorPicker` component (`packages/ui/src/primitives/ColorPicker.tsx`) — native `<input type="color">` + hex text input. Props: `value`, `onChange`, `label`, `onReset`. Show error state for invalid hex.
- [x] 2.2 Create `ColorPicker.module.css` — swatch circle, hex input field, reset button, error state styling. Use existing design tokens for borders/spacing.
- [x] 2.3 Add Storybook story (`packages/ui/src/primitives/ColorPicker.stories.tsx`) — default, with preset value, error state, dark background variants.

## 3. Contrast Indicator

- [x] 3.1 Create `ContrastBadge` component (`packages/ui/src/primitives/ContrastBadge.tsx`) — displays pass/fail pill with ratio value. Props: `foreground`, `background`. Green pill for pass, red for fail.
- [x] 3.2 Create `ContrastBadge.module.css` — pill styling with pass/fail color variants.

## 4. Admin Theme Settings Integration

- [ ] 4.1 Add "Custom Colors" section to `AdminThemeSettings` — render 5 `ColorPicker` instances (accent, background, text, surface, border) below the theme radio buttons. Pre-populate from selected base theme.
- [ ] 4.2 Add `ContrastBadge` indicators for text-on-background and text-on-surface pairings in the custom colors section.
- [ ] 4.3 Add "Reset All Colors" button that clears all custom overrides back to base theme defaults.
- [ ] 4.4 Update `buildPreviewTheme()` to merge `customColors` overrides on top of base theme tokens.
- [ ] 4.5 Update `loadSaved()` and `handleApply()` to persist/restore `customColors` in localStorage.
- [ ] 4.6 Clear `customColors` when user switches base theme via radio buttons.

## 5. Export / Import

- [ ] 5.1 Add "Export Theme" button — merges base tokens + custom overrides into `{ name, description, tokens }` JSON, triggers file download as `custom-theme.json`.
- [ ] 5.2 Add "Import Theme" button — file input accepting `.json`, validates against Theme schema, extracts the 5 customizable tokens into color pickers. Show error toast on invalid file.

## 6. Theme Engine Extension

- [ ] 6.1 Extend `useTheme` hook with `applyOverrides(overrides: Record<string, string> | null)` — merges partial token overrides on top of current base theme. `null` clears overrides.
- [ ] 6.2 Update `ThemeProvider` to accept optional `overrides` prop that layers on top of the theme's tokens.

## 7. Styling Updates

- [ ] 7.1 Update `AdminThemeSettings.module.css` with styles for the custom colors grid, export/import button row, and contrast badge layout.
