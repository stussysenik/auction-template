## Why

Phases 4 and 5 added 15+ new React components (dashboard views, auction mode rooms, forms, indicators) but none have Storybook stories or Cypress component tests. The original 7 components have stories; the new ones are invisible in Storybook. The white-label theming system works (inverted theme proved the concept) but has no infrastructure for artists to define custom themes — it's a manual CSS override. The token system is solid but lacks a lint rule to enforce token-only values, meaning hardcoded values can slip in. Without completing these gaps, the design system is a prototype, not a production foundation.

## What Changes

- **Storybook coverage for all new components** — stories for DashboardLayout, DashboardOverview, ArtworkManagement, ArtworkCreateForm, ProfileEditor, TimedAuctionRoom, DropRoom, OpenBiddingRoom, FixedPriceRoom, InventoryIndicator, RequireAuth, and ErrorBoundary
- **Artist theme system** — JSON-based theme definition that artists can configure per storefront, loaded at runtime, applied via CSS custom property overrides on a scoped container. Ships with 3 built-in themes (default B&W, warm gallery, dark mode)
- **Stylelint token enforcement** — custom stylelint rule that flags raw hex colors, px spacing outside `var()`, and raw font-size values in component CSS modules
- **Cypress component tests for new components** — component-level tests for the dashboard and auction mode components added in Phases 4-5
- **Theme preview in Storybook** — Storybook toolbar addon to switch between themes, allowing designers to preview all components in any theme

## Capabilities

### New Capabilities

- `theme-engine`: Runtime theme loading, JSON theme definition schema, built-in themes, and Storybook theme preview addon

### Modified Capabilities

- `design-system`: Stylelint token enforcement rule, complete Storybook coverage for all components
- `testing-infrastructure`: Cypress component tests for Phase 4-5 components

## Impact

- **React app** (`packages/ui/`): New Storybook stories, Cypress tests, theme engine hook + provider, 3 built-in theme JSON files
- **Build tooling**: Stylelint config with custom token enforcement rule
- **Storybook** (`.storybook/`): Theme switcher addon configuration
- **CI**: Stylelint added to lint step, Storybook build validation
