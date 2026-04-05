## Context

The platform has 22+ React components across buyer storefront, artist dashboard, and auction mode views. The original 7 components have Storybook stories and 5 have Cypress tests. The 15+ components added in Phases 4-5 have neither. The token system (base.css, responsive.css, theme-inverted.css, animations.css) is well-structured. An inverted theme proves white-label capability works. The CI pipeline has lint, type-check, storybook build, and test steps.

## Goals / Non-Goals

**Goals:**
- Every component has at least one Storybook story with interactive controls
- Artists can define a custom theme via a JSON file with color overrides
- Three built-in themes ship out of the box (B&W default, warm gallery, dark mode)
- Stylelint catches hardcoded values that bypass the token system
- Key new components have Cypress component tests
- Theme preview works in Storybook via toolbar toggle

**Non-Goals:**
- Chromatic visual regression (requires paid service — defer to Phase 7)
- Figma MCP vector pipeline (requires external Figma setup)
- Full WCAG audit (separate initiative)
- Theme builder UI for artists (admin UI — Phase 7)

## Decisions

### 1. Theme JSON schema with CSS custom property overrides

A theme is a JSON file with a `name`, optional `description`, and a flat `tokens` object mapping CSS custom property names to values. The `useTheme` hook reads the JSON, iterates the tokens, and sets them as inline style properties on a container `<div>`. This avoids runtime stylesheet manipulation.

```json
{
  "name": "Warm Gallery",
  "tokens": {
    "--color-bg": "#FAF7F2",
    "--color-text": "#2C1810",
    "--color-accent": "#8B4513"
  }
}
```

**Alternative considered:** CSS files per theme. Rejected because JSON is easier for artists to edit (no CSS syntax knowledge needed) and can be stored in the database alongside artist profiles.

### 2. Storybook theme toolbar via addon-toolbars

Use Storybook's built-in `globalTypes` and `decorators` to add a theme dropdown to the toolbar. Each story is wrapped in a `<ThemeProvider theme={selectedTheme}>` decorator. No custom addon code needed — just configuration in `.storybook/preview.ts`.

### 3. Stylelint custom rule via `stylelint-declaration-strict-value`

Use the existing `stylelint-declaration-strict-value` plugin to enforce that `color`, `background-color`, `border-color`, `font-size`, `padding`, `margin`, `gap`, and `box-shadow` properties must reference `var()` functions. Exceptions: `0`, `inherit`, `currentColor`, `transparent`, `none`, `auto`, percentage values, and calc expressions.

**Alternative considered:** Custom stylelint plugin. Rejected — the existing community plugin handles this use case.

### 4. Cypress component tests focus on interactive behavior

Stories cover visual states; Cypress tests cover user interaction: clicking, typing, form submission, state transitions. No need to duplicate static rendering tests between Storybook and Cypress.

## Risks / Trade-offs

**[Risk] Stylelint may flag legitimate exceptions** — Some CSS properties need raw values (grid-template-columns, z-index). → **Mitigation:** Configure specific property exceptions in the rule and document them.

**[Risk] Theme JSON doesn't validate against token names** — Invalid token names silently do nothing. → **Mitigation:** Add a `validateTheme()` function that checks token names against a known list and warns on unknowns.

**[Risk] Theme loading adds a FOUC on slow connections** — Theme JSON fetched at runtime means a flash of default theme. → **Mitigation:** Embed the default theme inline; only fetch custom themes. The 200ms theme transition animation (`--duration-theme-switch`) masks minor flashes.
