## Why

The gallery has visual artifacts: 5 items in a 3-column grid leaves an ugly empty cell in the bottom-right. Status badges (LIVE/UPCOMING/SOLD) look corporate and generic — not befitting an NYC art agency platform. The admin panel has no way to customize typography (font family, sizes) or visual identity. The platform needs an editorial, art-world aesthetic — understated, typographic, fresh — not a generic SaaS look.

## What Changes

- **Gallery grid fix** — center incomplete last rows, prevent empty cell gaps, constrain card max-width to avoid stretching
- **Status badge redesign** — replace chunky pill badges with editorial typographic indicators: red dot + italic for Live, muted pill for Upcoming, small-caps strikethrough for Sold
- **Display serif font** — add Playfair Display (Google Fonts) as an optional heading font, loadable via theme config. Brings art-world editorial feel.
- **Admin theme settings page** — `/admin/theme` where admins can: pick a built-in theme, override heading font family (system sans, Playfair Display serif, mono), adjust heading size scale, preview live before applying
- **Mobile-first polish** — fix navigation spacing, ensure cards fill width on small screens, verify touch targets, fix gallery title sizing at mobile breakpoints
- **Typography token extension** — add `--font-family-heading` token so headings and body can use different font families

## Capabilities

### New Capabilities

- `admin-theme-settings`: Admin UI page for live theme customization with font family, size, and color controls

### Modified Capabilities

- `design-system`: Add `--font-family-heading` token, Playfair Display font loading, gallery grid centering fix
- `storefront-ui`: Status badge redesign, mobile polish, gallery grid CSS fix

## Impact

- **React app** (`packages/ui/`): Gallery CSS fix, badge component redesign, new admin theme page, font loading
- **CSS tokens** (`packages/ui/src/tokens/`): New heading font token, responsive fixes
- **index.html**: Google Fonts preconnect/link for Playfair Display
