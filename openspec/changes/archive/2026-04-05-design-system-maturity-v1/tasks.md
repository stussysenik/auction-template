## 1. Theme Engine

- [x] 1.1 Create built-in theme JSON files in `packages/ui/src/themes/`: `default.json` (B&W: #FFFFFF bg, #000000 text), `warm-gallery.json` (cream bg #FAF7F2, dark brown text #2C1810, saddle brown accent #8B4513), `dark-mode.json` (near-black bg #121212, off-white text #E0E0E0, bright accent #BB86FC). Each file follows schema: `{ name, description?, tokens: { --token-name: value } }`.
- [x] 1.2 Create `useTheme` hook in `packages/ui/src/hooks/useTheme.ts`: manages current theme state, loads built-in themes, exposes `applyTheme(nameOrJson)` to set token overrides, `currentTheme` name, and `availableThemes` list. Validates theme JSON (name required, tokens keys must start with `--`). Falls back to default on invalid input.
- [x] 1.3 Create `ThemeProvider` component in `packages/ui/src/components/ThemeProvider.tsx`: wraps children in a `<div>` with CSS custom property overrides applied as inline styles from the current theme's tokens. Accepts `theme` prop (name or object). Uses `useTheme` hook internally.
- [x] 1.4 Configure Storybook theme preview in `.storybook/preview.ts`: add `globalTypes.theme` with toolbar dropdown listing Default, Warm Gallery, Dark Mode. Add decorator that wraps stories in `<ThemeProvider theme={context.globals.theme}>`.

## 2. Storybook Stories — Dashboard Components

- [x] 2.1 Create stories for `DashboardLayout` (`packages/ui/src/components/DashboardLayout.stories.tsx`): default story with mock Outlet content, mobile viewport variant. Use Storybook's `MemoryRouter` decorator for routing context.
- [x] 2.2 Create stories for `DashboardOverview` (`packages/ui/src/views/DashboardOverview.stories.tsx`): default with mock API data (4 stats + sales), empty state (zero stats, no sales), loading skeleton state.
- [x] 2.3 Create stories for `ArtworkManagement` (`packages/ui/src/views/ArtworkManagement.stories.tsx`): default with mock artworks in multiple statuses, filtered view (draft only), empty state.
- [x] 2.4 Create stories for `ArtworkCreateForm` (`packages/ui/src/views/ArtworkCreateForm.stories.tsx`): default empty form, form with validation errors shown, each auction mode selected (timed with duration, live drop with inventory, open bidding with info text, fixed price with inventory).
- [x] 2.5 Create stories for `ProfileEditor` (`packages/ui/src/views/ProfileEditor.stories.tsx`): default with pre-filled data, success state showing "Profile updated" message, validation error on empty name.

## 3. Storybook Stories — Auction Mode Components

- [x] 3.1 Create stories for `TimedAuctionRoom` (`packages/ui/src/components/TimedAuctionRoom.stories.tsx`): active state with countdown and bids, urgent state (< 60s remaining), anti-snipe extended state, ended state.
- [x] 3.2 Create stories for `DropRoom` (`packages/ui/src/components/DropRoom.stories.tsx`): scheduled state (waiting room with queue), active state (claim available), sold-out state (inventory 0).
- [x] 3.3 Create stories for `OpenBiddingRoom` (`packages/ui/src/components/OpenBiddingRoom.stories.tsx`): buyer view (bid form, no close button), artist view (bid form + close button), closed state.
- [x] 3.4 Create stories for `FixedPriceRoom` (`packages/ui/src/components/FixedPriceRoom.stories.tsx`): available state (buy now enabled), sold-out state (button disabled), purchase loading state.
- [x] 3.5 Create stories for `InventoryIndicator` (`packages/ui/src/components/InventoryIndicator.stories.tsx`): various counts (10, 3, 1, 0 sold out).

## 4. Stylelint Token Enforcement

- [x] 4.1 Install `stylelint` and `stylelint-declaration-strict-value` as dev dependencies. Create `.stylelintrc.json` in `packages/ui/` configuring the plugin to enforce `var()` usage for: `color`, `background-color`, `border-color`, `font-size`, `box-shadow`. Allow exceptions: `0`, `inherit`, `currentColor`, `transparent`, `none`, `auto`, percentage values. Add `lint:css` script to `packages/ui/package.json`.
- [x] 4.2 Fix any existing CSS module violations surfaced by the new Stylelint rules. Run `lint:css` and correct all errors in component CSS modules by replacing hardcoded values with token references.

## 5. Cypress Component Tests

- [x] 5.1 Create Cypress component tests for `InventoryIndicator` and `DropRoom`: test count display, sold-out state, queue join button click callback, claim button click callback.
- [x] 5.2 Create Cypress component tests for `FixedPriceRoom` and `OpenBiddingRoom`: test buy now click callback, sold-out disables button, artist close button visibility and click callback.
- [x] 5.3 Create Cypress component test for `ArtworkManagement` filter behavior: mount with mock artworks, click filter buttons, verify filtered list.
