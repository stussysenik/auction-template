## Context

The gallery grid uses `auto-fill` with `minmax(320px, 1fr)` which leaves empty cells when items don't fill the last row. Status badges use solid-background pills that look like SaaS UI, not art-world editorial. The font stack is system sans-serif only. The admin panel has artist/artwork/user management but no theme customization page. The theme engine exists (useTheme hook, ThemeProvider, 3 built-in themes) but only handles color tokens — no font family or size overrides.

## Goals / Non-Goals

**Goals:**
- Gallery grid handles incomplete rows gracefully (centered, no empty cells)
- Status badges feel editorial and understated — befitting a serious art platform
- Admins can switch heading fonts between sans-serif, serif (Playfair Display), and mono
- Admins can adjust the heading size scale multiplier
- Mobile layout is polished — no overlaps, proper spacing, touch-friendly
- Typography system supports separate heading and body font families

**Non-Goals:**
- Custom font upload (v1 ships with 3 font options)
- Per-artist theme editor (admin controls the platform theme)
- Full WYSIWYG typography editor

## Decisions

### 1. Gallery grid: `justify-content: center` + `max-width` on cards

Set `justify-content: center` on the grid container so the last row's items center rather than aligning left with empty space. Add `max-width: 400px` on cards to prevent them from stretching too wide on large screens. This handles 5 items in 3 columns gracefully — the 2 bottom items center under the top 3.

### 2. Status badges: typographic editorial style

Replace solid-color pill badges with:
- **Live**: small pulsing red circle (6px) + "Live" in italic, placed top-left
- **Upcoming**: subtle outlined pill, `--color-text-secondary` text and border
- **Sold**: gray overlay on the image with "Sold" text centered, reduces image opacity

### 3. Playfair Display via Google Fonts `<link>`

Add a `<link>` to Google Fonts in `index.html` for Playfair Display (weights 400, 700). Define `--font-family-heading` token defaulting to the system sans-serif stack. When serif is selected in admin, override to `"Playfair Display", Georgia, serif`.

**Alternative considered:** Self-hosting the font. Rejected for v1 — Google Fonts CDN is simpler and has good caching.

### 4. Admin theme settings as a simple form

New view at `/admin/theme` with:
- Theme picker: radio buttons for Default, Warm Gallery, Dark Mode
- Heading font: radio buttons for Sans-serif, Serif (Playfair), Mono
- Heading scale: range slider (0.8x to 1.2x) that multiplies all `--text-*` heading values
- Live preview panel showing a sample card + heading with current settings
- "Apply" button saves to localStorage and reloads ThemeProvider

### 5. Mobile polish checklist

- Navigation: ensure horizontal scroll doesn't occur at 320px
- Gallery title: use `clamp()` for responsive sizing
- Card images: consistent `aspect-ratio: 4/3` with `object-fit: cover`
- Touch targets: verify all interactive elements meet 44px minimum

## Risks / Trade-offs

**[Risk] Google Fonts is a third-party dependency** → Acceptable for v1. Font-display: swap prevents FOIT.

**[Risk] Theme settings in localStorage are per-device** → Acceptable for v1. Future: persist in Rails admin settings table.
