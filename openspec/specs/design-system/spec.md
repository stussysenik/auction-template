# design-system

CSS custom properties token system, Storybook component library, and Figma MCP vector/SVG pipeline. Establishes the visual foundation for a MOMA-clean, black-and-white, typography-first aesthetic with white-label theming support. All visual values flow from design tokens — no hardcoded values in components.

**Capability**: `design-system`
**Service**: React (Vite) PWA
**Dependencies**: Storybook, Figma MCP, PostCSS

---

## ADDED Requirements

### Requirement: Design Token Architecture

The system SHALL define all visual values as CSS custom properties organized into five categories: color (`--color-*`), spacing (`--space-*`), typography (`--font-*`, `--text-*`), animation (`--ease-*`, `--duration-*`), and elevation (`--shadow-*`). Tokens MUST be declared on the `:root` selector and MUST be the sole source of visual values consumed by components. No component stylesheet SHALL contain hardcoded color hex values, pixel-based spacing outside of token references, or raw font-size declarations.

#### Scenario: Tokens loaded at root level

- **WHEN** the application stylesheet is parsed by the browser
- **THEN** the system SHALL have all design tokens declared as CSS custom properties on the `:root` element, organized in a single `tokens.css` file (or equivalent module), with each token prefixed by its category namespace (e.g., `--color-surface`, `--space-md`, `--font-body`).

#### Scenario: Component uses only token values

- **WHEN** a developer authors or modifies any component stylesheet
- **THEN** every color, spacing, font-size, box-shadow, transition-duration, and transition-timing-function value MUST reference a CSS custom property from the token system (e.g., `color: var(--color-text-primary)`) and MUST NOT use hardcoded literals.

#### Scenario: No hardcoded values in components

- **WHEN** a CI linting step runs against the component stylesheets
- **THEN** the system SHALL flag any raw hex color value, raw pixel spacing value not wrapped in a `var()` reference, or raw font-size declaration as a lint error, and the build MUST fail until the violation is resolved.

---

### Requirement: White-label Theming

The system SHALL support runtime theme switching by overriding CSS custom property values. A theme is defined as a JSON file mapping token names to replacement values. The system MUST ship with a default black-and-white theme. Applying a theme SHALL update all components that reference the overridden tokens without a page reload. Artists MAY define custom themes scoped to their storefront.

#### Scenario: Default B&W theme applied

- **WHEN** the application loads without a custom theme specified
- **THEN** the system SHALL apply the default black-and-white theme where `--color-surface` is `#FFFFFF`, `--color-text-primary` is `#000000`, `--color-accent` is `#000000`, and all components render in the MOMA-clean monochrome aesthetic.

#### Scenario: Custom artist theme applied

- **WHEN** a visitor navigates to an artist's storefront that has a custom theme JSON configured
- **THEN** the system SHALL fetch the theme JSON, override the corresponding CSS custom properties on the storefront's root container, and re-render all descendant components with the new token values without triggering a full page reload.

#### Scenario: Theme switch updates all components

- **WHEN** a theme is applied (default or custom) at runtime
- **THEN** every component that references overridden CSS custom properties SHALL immediately reflect the new values via CSS cascade inheritance, the transition between themes SHALL be animated over 200ms using `--duration-theme-switch`, and no component SHALL retain stale visual values from the previous theme.

---

### Requirement: Storybook Component Library

The system SHALL maintain a Storybook instance documenting every UI component in the design system. Each component MUST have at least one story. Stories SHALL demonstrate: all visual variants (e.g., primary, secondary, ghost for buttons), all interactive states (default, hover, focus, active, disabled), responsive behavior at mobile (375px), tablet (768px), and desktop (1280px) viewport widths, and accessibility annotations (ARIA roles, keyboard navigation notes). Storybook MUST build without errors on every CI run.

#### Scenario: All components have stories

- **WHEN** a new UI component is added to the codebase
- **THEN** a corresponding `.stories.tsx` file MUST be created in the same directory, containing at least a default story and stories for each visual variant and state, before the PR can be merged.

#### Scenario: Stories render correctly

- **WHEN** Storybook is built or served locally
- **THEN** every registered story SHALL render without JavaScript errors, display the component in its intended visual state, and respond to Storybook controls/args for interactive property exploration.

#### Scenario: Storybook builds without errors

- **WHEN** the CI pipeline runs the `build-storybook` command
- **THEN** the build SHALL complete with exit code 0, produce a static Storybook site in the designated output directory, and the build log MUST contain zero errors or unresolved module warnings.

---

### Requirement: Figma MCP Vector Pipeline

The system SHALL maintain SVG and vector assets generated via Figma MCP with semantic layer naming conventions. Each SVG asset MUST use descriptive layer IDs (e.g., `icon-bid`, `logo-wordmark`, `illustration-empty-state`) rather than auto-generated Figma names. Assets SHALL be version-controlled alongside source code. The Figma MCP pipeline MUST support iterative design updates — re-exporting an asset SHALL overwrite the existing file at the same path, preserving git history.

#### Scenario: SVG assets exported with semantic layers

- **WHEN** a designer exports an SVG asset via Figma MCP
- **THEN** every layer and group in the exported SVG MUST carry a human-readable `id` attribute following the naming convention `{category}-{name}` (e.g., `icon-hammer`, `logo-primary`), and auto-generated Figma layer names (e.g., `Vector 42`, `Group 7`) MUST be renamed before export.

#### Scenario: Assets versioned alongside code

- **WHEN** an SVG asset is exported or updated via Figma MCP
- **THEN** the asset file SHALL be written to the `src/assets/vectors/` directory (or the configured asset path), committed to version control in the same branch as any code changes that reference it, and the asset's modification history SHALL be traceable via git log.

#### Scenario: Figma MCP can update assets

- **WHEN** a designer iterates on an existing SVG asset in Figma and re-exports via Figma MCP
- **THEN** the system SHALL overwrite the existing file at the same path (matching by semantic layer ID or filename), preserve the file's git history as a modification rather than a delete-and-recreate, and any component referencing the asset SHALL display the updated version on next build without code changes.

---

### Requirement: Typography Scale

The system SHALL implement a modular type scale with a ratio of 1.25 (Major Third). The base font size SHALL be 16px (1rem). The scale SHALL define at least: `--text-xs` (0.64rem), `--text-sm` (0.8rem), `--text-base` (1rem), `--text-md` (1.25rem), `--text-lg` (1.563rem), `--text-xl` (1.953rem), `--text-2xl` (2.441rem), `--text-3xl` (3.052rem). The font stack SHALL use system fonts: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`. Line height for body text MUST be at least 1.6. Heading line height SHALL be between 1.1 and 1.3.

#### Scenario: Type scale renders at all breakpoints

- **WHEN** the application renders on viewports from 320px to 2560px wide
- **THEN** all text elements SHALL use sizes from the defined type scale tokens, headings SHALL scale down gracefully on mobile using `clamp()` with the token values as bounds, and no text SHALL overflow its container or become unreadably small (minimum 12px computed size).

#### Scenario: Font fallback works

- **WHEN** the application loads on a device where the primary system font is unavailable
- **THEN** the font stack SHALL cascade through the defined fallback fonts without layout shift (system fonts are pre-installed), the rendered text SHALL maintain consistent metrics across fallback fonts, and no Flash of Unstyled Text (FOUT) SHALL occur since all fonts are system-native.

#### Scenario: Line-height meets minimum 1.6

- **WHEN** any body text, paragraph, or list content is rendered
- **THEN** the computed `line-height` MUST be at least 1.6 relative to the element's font size, headings (h1-h6) SHALL have a `line-height` between 1.1 and 1.3, and captions/labels SHALL have a `line-height` of at least 1.4 to ensure readability and accessibility compliance.

---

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

---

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
