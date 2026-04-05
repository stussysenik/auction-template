# design-system

Delta spec for design-system capability — adds Stylelint token enforcement and complete Storybook coverage.

---

## ADDED Requirements

### Requirement: Stylelint Token Enforcement

The system SHALL enforce that component CSS Modules use design tokens (CSS custom properties) for all visual values. A Stylelint configuration SHALL flag raw hex colors, raw pixel spacing, and raw font-size declarations in CSS module files as lint errors.

#### Scenario: Raw hex color flagged

- **WHEN** a CSS module file contains a `color`, `background-color`, or `border-color` property with a raw hex value (e.g., `#FF0000`)
- **THEN** Stylelint SHALL report an error with a message indicating the property must use a `var()` token reference

#### Scenario: Token reference accepted

- **WHEN** a CSS module file contains `color: var(--color-text)` or `background-color: var(--color-bg)`
- **THEN** Stylelint SHALL NOT report an error for those properties

#### Scenario: Exceptions allowed

- **WHEN** a CSS module file uses `0`, `inherit`, `currentColor`, `transparent`, `none`, `auto`, percentage values, or `calc()` expressions
- **THEN** Stylelint SHALL NOT report errors for those values

### Requirement: Complete Storybook Coverage

The system SHALL have Storybook stories for every UI component in the codebase. Components added in Phase 4 (artist dashboard) and Phase 5 (auction modes) SHALL each have at least one story demonstrating their default state and key interactive variants.

#### Scenario: Dashboard components have stories

- **WHEN** Storybook is loaded
- **THEN** stories SHALL exist for: DashboardLayout, DashboardOverview, ArtworkManagement, ArtworkCreateForm, ProfileEditor

#### Scenario: Auction mode components have stories

- **WHEN** Storybook is loaded
- **THEN** stories SHALL exist for: TimedAuctionRoom, DropRoom, OpenBiddingRoom, FixedPriceRoom, InventoryIndicator

#### Scenario: Storybook builds without errors

- **WHEN** the CI pipeline runs `build-storybook`
- **THEN** the build SHALL complete with exit code 0 and include stories for all listed components
