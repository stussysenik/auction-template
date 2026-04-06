## Context

AdminThemeSettings currently offers three preset themes via radio buttons. The existing `ThemeProvider` and `useTheme` hook already support arbitrary token objects — the infrastructure for custom themes exists, but there's no UI for admins to define custom colors. The design token system uses CSS custom properties (`--color-*`), which makes runtime overrides straightforward.

Key constraint: this is a white-label platform. Admins are non-technical users (artists, gallery owners). The color picker must be intuitive and prevent them from creating inaccessible color combinations.

## Goals / Non-Goals

**Goals:**
- Let admins pick custom colors for the 5 core tokens: accent, background, text, surface, border
- Live-preview changes before applying
- Warn on WCAG AA contrast failures (text-on-background, text-on-surface)
- Export/import custom palettes as JSON
- Keep the UI simple — no overwhelming HSL sliders or 20-field forms

**Non-Goals:**
- Full design token editor (spacing, typography, shadows — out of scope)
- Server-side theme persistence (stays in localStorage for now)
- Multi-theme management UI (one custom palette at a time)
- Color palette generation / AI color suggestions

## Decisions

### 1. Native `<input type="color">` + hex text input (not a custom canvas picker)

**Rationale:** Native color inputs are accessible, mobile-friendly, and zero-dependency. A hex text field alongside gives power users direct control. Building a custom canvas-based picker adds complexity without proportional value — the native picker already provides HSL/RGB modes on all major browsers.

**Alternative considered:** Third-party library (react-colorful). Rejected because it's an extra dependency for a single admin page, and native inputs cover the use case.

### 2. "Start from base theme" model

Custom colors layer on top of a selected base theme. Admin picks a base (Default, Warm Gallery, Dark Mode), then overrides individual tokens. This avoids requiring admins to set every color from scratch.

**Alternative considered:** Fully independent custom theme (all tokens required). Rejected because it creates a worse UX — most admins want to tweak 1-2 colors, not define an entire palette.

### 3. Contrast checking via relative luminance calculation

WCAG AA requires 4.5:1 for normal text, 3:1 for large text. We'll compute relative luminance from hex values and display a pass/fail badge next to each text-background pairing. Pure math — no external dependency needed.

### 4. Export/import as JSON matching existing Theme schema

Custom palettes export as the same `{ name, tokens }` shape that `useTheme` already accepts. This means exported themes are directly compatible with the theme engine — an admin could share a JSON file that another instance loads as a built-in theme.

### 5. Extend existing localStorage schema

Current: `{ theme, headingFont, headingScale }`
New: `{ theme, headingFont, headingScale, customColors: Record<string, string> | null }`

When `customColors` is non-null, the preview and applied theme merge `customColors` over the base theme's tokens. Null means "no overrides, use base theme as-is."

## Risks / Trade-offs

- **Risk: Color picker UX varies across browsers** → Mitigation: The hex text input is the reliable fallback; the native picker is progressive enhancement
- **Risk: Admins create inaccessible combinations** → Mitigation: Contrast warnings are prominent but non-blocking — we warn, not prevent, to respect admin autonomy
- **Risk: localStorage limit (~5MB)** → Mitigation: A custom color set is ~200 bytes; not a concern
- **Trade-off: No server persistence** → Accepted: server-side theme storage is a future change when the API layer is built; localStorage works for single-admin setups now
