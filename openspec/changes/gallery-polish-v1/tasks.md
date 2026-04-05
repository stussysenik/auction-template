## 1. Typography & Font Loading

- [x] 1.1 Add Google Fonts Playfair Display `<link>` to `packages/ui/index.html`: preconnect to fonts.googleapis.com and fonts.gstatic.com, link Playfair Display weights 400+700 with `display=swap`.
- [x] 1.2 Add `--font-family-heading` token to `packages/ui/src/tokens/base.css`: default to the same system sans-serif stack as `--font-family`. Add `--heading-scale` token defaulting to `1`. Update all heading styles (h1-h6) in base.css to use `font-family: var(--font-family-heading)`.
- [x] 1.3 Update theme JSON files to include `--font-family-heading` token. Default theme keeps sans-serif. Add font family values that admins can override.

## 2. Gallery Grid Fix

- [x] 2.1 Fix gallery grid CSS in `packages/ui/src/components/GalleryGrid.module.css`: add `justify-content: center` (or `justify-items: center`) to center incomplete last rows. Add `max-width: 400px` on card wrappers to prevent stretching. Ensure cards still fill available space properly within the max-width constraint. Test with 1, 2, 3, 4, 5 items visually.
- [x] 2.2 Add responsive gallery title sizing in `packages/ui/src/views/Gallery.module.css`: use `font-size: clamp(var(--text-xl), 5vw, var(--text-3xl))` for the gallery heading. Ensure no horizontal overflow at 320px viewport.

## 3. Status Badge Redesign

- [x] 3.1 Redesign status badges in `packages/ui/src/components/ArtworkCard.tsx` and `ArtworkCard.module.css`: replace pill badges with editorial treatment. **Live**: small pulsing red dot (6px circle with CSS pulse animation) + "Live" in italic, top-left positioning. **Upcoming**: subtle outlined pill, muted `--color-text-secondary` text and border. **Sold**: semi-transparent dark overlay on the entire image with "Sold" text centered in white, image opacity reduced to 0.6.

## 4. Mobile Polish

- [x] 4.1 Audit and fix Navigation mobile layout in `packages/ui/src/components/Navigation.module.css`: ensure no horizontal scroll at 320px, verify touch targets are 44px minimum, ensure all nav items (Gallery, Artists, Dashboard, Admin) fit without overflow. If too many items, collapse into a hamburger menu at mobile.
- [x] 4.2 Audit ArtworkCard mobile behavior in `packages/ui/src/components/ArtworkCard.module.css`: ensure cards use full width on mobile (1 column), images maintain `aspect-ratio: 4/3` with `object-fit: cover`, text doesn't overflow.

## 5. Admin Theme Settings Page

- [x] 5.1 Create `AdminThemeSettings` view at `packages/ui/src/views/admin/AdminThemeSettings.tsx` with CSS Module. Three sections: Theme Picker (radio buttons for Default/Warm Gallery/Dark Mode), Heading Font (radio buttons for Sans-serif/Serif/Mono with font preview text), Heading Scale (range slider 0.8-1.2 with current value display). Live preview panel on the right showing a sample ArtworkCard + heading + body text with current settings. "Apply Theme" button saves to localStorage. Wire useTheme hook to apply changes.
- [x] 5.2 Register `/admin/theme` route in `App.tsx` under the admin layout. Add "Theme" link to AdminLayout sidebar navigation.
- [x] 5.3 Update `useTheme` hook to support `--font-family-heading` and `--heading-scale` tokens. When applying a theme, merge font/scale settings from localStorage into the active theme's token overrides. Load saved theme settings from localStorage on app startup so they persist across sessions.

## 6. Tests

- [x] 6.1 Add Playwright E2E test for gallery grid: verify no empty cells visible, cards centered on incomplete rows. Test at desktop (3-col) and mobile (1-col) viewports.
- [x] 6.2 Add Playwright E2E test for admin theme settings: navigate to /admin/theme, select serif font, verify preview updates, apply theme, verify heading font changed.
