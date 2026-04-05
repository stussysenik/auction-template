# Storefront UI

Buyer-facing React (Vite) PWA for the auction platform. MOMA-clean, Cargo-template inspired, black-and-white, typography-first design. Native CSS with GPU-accelerated animations. Installable progressive web app with offline gallery support and real-time auction participation via Phoenix WebSocket channels.

**Capability**: `storefront-ui`

---

## ADDED Requirements

### Requirement: Gallery Grid View

The system SHALL display artworks in a responsive CSS Grid layout. Each artwork card SHALL render: artwork image (with Boneyard skeleton placeholder during load), title, artist name, current price or current bid amount, and auction status indicator (timed, live drop, open bidding, fixed price, sold).

The grid MUST adapt to viewport width using native CSS Grid with no JavaScript layout calculations.

#### Scenario: Gallery loads with skeleton placeholders

- **WHEN** the gallery page is requested
- **THEN** the system SHALL immediately render Boneyard skeleton placeholders in the grid layout for each artwork card position
- **AND** each skeleton SHALL match the dimensions of the final rendered card
- **AND** skeletons SHALL display a CSS shimmer animation using GPU-accelerated `translateX` transforms

#### Scenario: Artwork images resolve and replace skeletons

- **WHEN** an artwork image finishes loading
- **THEN** the system SHALL fade in the image using a CSS `opacity` transition (0 to 1, duration from `--animation-image-reveal` token)
- **AND** the skeleton placeholder SHALL be removed from the DOM
- **AND** the title, artist name, price, and status indicator SHALL render with their final values

#### Scenario: Empty gallery state

- **WHEN** the gallery contains zero artworks
- **THEN** the system SHALL display a centered typographic message: "No artworks listed"
- **AND** the message SHALL use the `--font-size-lg` token and `--color-text-secondary` token

#### Scenario: Responsive breakpoints

- **WHEN** the viewport width is below 640px (mobile)
- **THEN** the grid SHALL render 1 column

- **WHEN** the viewport width is between 640px and 1024px (tablet)
- **THEN** the grid SHALL render 2 columns

- **WHEN** the viewport width is above 1024px (desktop)
- **THEN** the grid SHALL render 3 or more columns, auto-filling based on `--grid-card-min-width` token (default 320px)

---

### Requirement: Artwork Detail View

The system SHALL display a full artwork detail page containing: high-resolution image with Boneyard skeleton on load, title, artist name (linked to artist page), medium, nationality, year, 32-color CIELAB palette visualization, auction controls (bid input for auction modes, buy button for fixed price), and bid history list.

#### Scenario: Detail page loads

- **WHEN** a buyer navigates to an artwork detail route (`/artworks/:id`)
- **THEN** the system SHALL render the Boneyard skeleton for the image area
- **AND** SHALL populate title, artist name, medium, nationality, and year from the artwork metadata
- **AND** the artist name SHALL link to the artist page (`/artists/:slug`)
- **AND** the auction controls section SHALL render the appropriate interface based on auction mode

#### Scenario: 32-color palette renders

- **WHEN** the artwork detail page loads
- **THEN** the system SHALL render a palette visualization displaying all 32 extracted CIELAB colors
- **AND** each color swatch SHALL be rendered as a CSS element with `background-color` set to the sRGB conversion of the CIELAB value
- **AND** the palette MUST be laid out in a grid or strip arrangement sized via `--palette-swatch-size` token (default 24px)

#### Scenario: Bid history updates in real-time

- **WHEN** a new bid is placed on the artwork by any buyer
- **THEN** the bid history list SHALL prepend the new bid entry without a full page reload
- **AND** the new entry SHALL animate in using a CSS `translateY` + `opacity` transition (GPU-accelerated)
- **AND** the current price display SHALL update to reflect the new highest bid
- **AND** the WebSocket channel (`auction:<auction_id>`) SHALL push the bid event to all connected clients

---

### Requirement: Auction Room

The system SHALL provide a real-time auction interface for active auctions. The room SHALL display: current highest bid, bid input field with validation, countdown timer (for timed auctions), queue position indicator (for live drops), and a scrolling bid history feed. The room MUST maintain a persistent WebSocket connection to the Phoenix `auction:<auction_id>` channel.

#### Scenario: Auction room loads with current state

- **WHEN** a buyer enters the auction room (`/auctions/:id`)
- **THEN** the system SHALL establish a WebSocket connection to the Phoenix `auction:<auction_id>` channel
- **AND** SHALL render the current highest bid amount from the channel join payload
- **AND** SHALL render the countdown timer (for timed mode) or queue position (for drop mode) from the channel state
- **AND** the bid input field SHALL enforce a minimum bid increment above the current highest bid

#### Scenario: Bid placed updates all connected clients

- **WHEN** a buyer submits a valid bid via the bid input
- **THEN** the system SHALL push a `new_bid` event to the Phoenix channel
- **AND** all connected clients SHALL receive the broadcast and update their current bid display
- **AND** the bid history feed SHALL prepend the new bid with bidder identifier and timestamp
- **AND** the bid input minimum SHALL update to reflect the new highest bid plus minimum increment

#### Scenario: Countdown timer ticks

- **WHEN** a timed auction room is active
- **THEN** the system SHALL display a countdown timer that ticks every second
- **AND** the timer SHALL use `requestAnimationFrame` for smooth visual updates
- **AND** the timer display SHALL use tabular-nums (`font-variant-numeric: tabular-nums`) to prevent layout shift
- **AND WHEN** the timer reaches zero, the system SHALL display "Auction Ended" and disable the bid input

#### Scenario: Anti-snipe extension updates timer visually

- **WHEN** a bid is placed within the anti-snipe window (last N seconds, configured by auction)
- **THEN** the Phoenix channel SHALL broadcast a `timer_extended` event with the new end time
- **AND** the countdown timer SHALL smoothly update to the new remaining time
- **AND** the system SHALL display a brief visual indicator (CSS animation on the timer element using `scale` transform) to signal the extension

---

### Requirement: Artist Page

The system SHALL display an artist profile page containing: artist name, bio text, a grid of the artist's listed artworks, and a section for past sales.

#### Scenario: Artist page loads

- **WHEN** a buyer navigates to an artist page (`/artists/:slug`)
- **THEN** the system SHALL render the artist's name using `--font-size-xl` token
- **AND** SHALL render the bio text with `line-height` >= 1.6 and `max-width` of `--prose-max-width` token (default 65ch)
- **AND** SHALL display a grid of the artist's artworks using the same card component as the gallery grid (REQ-STORE-001)

#### Scenario: Artworks filtered by status

- **WHEN** the artist page loads
- **THEN** the system SHALL display filter controls for artwork status: "All", "Active", "Upcoming", "Sold"
- **AND** the default filter SHALL be "All"
- **AND WHEN** a buyer selects a filter, the artwork grid SHALL update to show only artworks matching the selected status
- **AND** the filter transition SHALL use a CSS `opacity` fade (GPU-accelerated) on the grid container

---

### Requirement: PWA Requirements

The system SHALL function as an installable Progressive Web App. The app MUST register a service worker that caches gallery assets for offline browsing and MUST support push notifications for auction events.

#### Scenario: App is installable

- **WHEN** a buyer visits the storefront in a supported browser
- **THEN** the app SHALL serve a valid `manifest.json` with `name`, `short_name`, `start_url`, `display: standalone`, `theme_color` (from `--color-bg` token), and `background_color` (from `--color-bg` token)
- **AND** the service worker SHALL precache the app shell (HTML, CSS, JS bundles)
- **AND** the browser's install prompt SHALL be available after meeting PWA installability criteria

#### Scenario: Offline gallery browsing works

- **WHEN** the buyer loses network connectivity
- **THEN** the service worker SHALL serve cached gallery data and artwork images from the Cache API
- **AND** the buyer SHALL be able to browse previously loaded gallery pages and artwork detail pages
- **AND** any navigation to uncached content SHALL display a styled offline fallback page using `--color-text-secondary` and a "You're offline" typographic message
- **AND WHEN** connectivity is restored, the service worker SHALL fetch updated data in the background

#### Scenario: Push notification on outbid

- **WHEN** a buyer is outbid on an artwork they have bid on
- **THEN** the system SHALL send a push notification via the Web Push API
- **AND** the notification SHALL include the artwork title and the new highest bid amount
- **AND** tapping the notification SHALL navigate to the auction room for that artwork
- **AND** the buyer MUST have granted notification permission prior to receiving push events

---

### Requirement: Design Token System

The system SHALL use CSS custom properties (custom properties on `:root`) for all visual values including colors, spacing, typography scale, and animation timing. Theme switching SHALL be achievable by overriding token values on a parent element or via an alternate stylesheet.

The following token categories MUST be defined:

- **Colors**: `--color-bg`, `--color-text`, `--color-text-secondary`, `--color-border`, `--color-accent`, `--color-bid-highlight`
- **Spacing**: `--space-xs`, `--space-sm`, `--space-md`, `--space-lg`, `--space-xl` (based on a consistent scale)
- **Typography**: `--font-family`, `--font-size-sm`, `--font-size-base`, `--font-size-md`, `--font-size-lg`, `--font-size-xl`, `--font-size-2xl`
- **Animation**: `--animation-duration-fast`, `--animation-duration-base`, `--animation-duration-slow`, `--animation-image-reveal`, `--animation-easing`
- **Layout**: `--grid-card-min-width`, `--prose-max-width`, `--palette-swatch-size`

#### Scenario: Default B&W theme renders

- **WHEN** the storefront loads with no theme override
- **THEN** `--color-bg` SHALL resolve to white (`#FFFFFF`)
- **AND** `--color-text` SHALL resolve to black (`#000000`)
- **AND** `--color-border` SHALL resolve to a light gray (`#E5E5E5`)
- **AND** `--color-accent` SHALL resolve to black (`#000000`)
- **AND** all UI elements SHALL derive their color values exclusively from these tokens

#### Scenario: Custom theme applied via token override

- **WHEN** a `data-theme` attribute is set on the `<html>` element (e.g., `data-theme="inverted"`)
- **THEN** the system SHALL apply an alternate set of CSS custom property values scoped to `[data-theme="inverted"]`
- **AND** all components SHALL reactively reflect the new token values without JavaScript recalculation
- **AND** the transition between themes SHALL use a CSS `transition` on `background-color` and `color` properties

---

### Requirement: Typography System

The system SHALL implement a typographic scale using a system font stack for body text and an optional display font for headings. All text MUST conform to the following constraints:

- Body text `line-height` SHALL be >= 1.6
- Heading `letter-spacing` SHALL be between 0.5px and 2px
- The font stack SHALL include system fonts as primary with web-safe fallbacks: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
- Font sizes SHALL reference the design token scale (REQ-STORE-006)

#### Scenario: Type scale renders correctly

- **WHEN** any page loads
- **THEN** `--font-size-sm` SHALL render smaller than `--font-size-base`
- **AND** `--font-size-base` < `--font-size-md` < `--font-size-lg` < `--font-size-xl` < `--font-size-2xl`
- **AND** body text SHALL use `--font-size-base` with `line-height: var(--line-height-body)` (>= 1.6)
- **AND** headings SHALL use `letter-spacing` within the range of 0.5px to 2px
- **AND** the computed `font-family` SHALL resolve to a system font from the defined stack

#### Scenario: Font fallback chain works

- **WHEN** the primary system font is unavailable
- **THEN** the browser SHALL fall through the font stack to the next available font
- **AND** layout dimensions SHALL not shift (system fonts have similar metrics)
- **AND** no FOIT (Flash of Invisible Text) or FOUT (Flash of Unstyled Text) SHALL occur since only system fonts are used

---

### Requirement: Animation System

The system SHALL use native CSS animations and the View Transitions API for all motion. Animations MUST be GPU-accelerated, using only `transform` (`translate`, `scale`, `rotate`) and `opacity` properties. No layout-triggering properties (`width`, `height`, `top`, `left`, `margin`, `padding`) SHALL be animated.

All animation durations and easing functions SHALL reference design tokens (REQ-STORE-006).

#### Scenario: Page transition animates

- **WHEN** a buyer navigates between routes (e.g., gallery to artwork detail)
- **THEN** the system SHALL use the View Transitions API (where supported) to animate the transition
- **AND** the outgoing page SHALL fade out using `opacity: 1 -> 0` over `--animation-duration-base`
- **AND** the incoming page SHALL fade in using `opacity: 0 -> 1` over `--animation-duration-base`
- **AND** the transition easing SHALL use `--animation-easing` token
- **AND WHEN** the View Transitions API is not supported, navigation SHALL proceed without animation (progressive enhancement)

#### Scenario: Bid update animates

- **WHEN** the current bid display updates due to a new bid
- **THEN** the bid amount text SHALL animate using a `scale(1.05)` transform followed by `scale(1)` (pop effect)
- **AND** the animation duration SHALL be `--animation-duration-fast`
- **AND** the bid history entry SHALL slide in from above using `translateY(-8px)` to `translateY(0)` with `opacity: 0 -> 1`

#### Scenario: Image fade-in on load

- **WHEN** an artwork image finishes loading (in gallery or detail view)
- **THEN** the image SHALL transition from `opacity: 0` to `opacity: 1` over `--animation-image-reveal` duration
- **AND** the Boneyard skeleton placeholder SHALL be hidden via `opacity: 0` simultaneously
- **AND** no layout shift SHALL occur during the transition (image dimensions MUST be reserved via `aspect-ratio` or explicit `width`/`height` attributes)

### Requirement: Mobile-first Responsive Design

The system SHALL implement a mobile-first responsive design paradigm where base CSS targets phone viewports (320px+) and breakpoints scale up via `min-width` media queries. All interactive elements MUST meet minimum touch target sizes. Font sizes MUST prevent unwanted browser zoom on mobile.

#### Scenario: Base styles target mobile viewport

- **WHEN** the application loads on a device with viewport width below 640px
- **THEN** all layouts SHALL render correctly with single-column grids, stacked navigation, and full-width components
- **AND** no horizontal scrolling SHALL occur at any viewport width >= 320px

#### Scenario: Breakpoints scale up via min-width

- **WHEN** the viewport width crosses 640px, 768px, 1024px, or 1280px thresholds
- **THEN** the layout SHALL progressively enhance with multi-column grids, expanded navigation, and wider content areas
- **AND** all breakpoint media queries MUST use `min-width` (never `max-width`) to enforce mobile-first cascade

#### Scenario: Touch targets meet minimum size

- **WHEN** an interactive element (button, link, form control, card) is rendered on any viewport
- **THEN** the element's tap target area MUST be at least 44x44 CSS pixels as per Apple Human Interface Guidelines
- **AND** adjacent tap targets MUST have at least 8px of spacing to prevent mis-taps

#### Scenario: Font size prevents mobile zoom

- **WHEN** the application renders text or form inputs on mobile Safari (iOS)
- **THEN** no text element SHALL use a computed font-size below 16px
- **AND** all `<input>` and `<textarea>` elements MUST have `font-size: 16px` or larger to prevent iOS auto-zoom on focus

### Requirement: Pretext Text Measurement

The system SHALL use Pretext (`@chenglou/pretext`) for zero-DOM-reflow text measurement in gallery cards, bid feeds, and any view requiring accurate text height prediction. DOM-based text measurement (getBoundingClientRect, offsetHeight) MUST NOT be used for layout calculations in scroll-heavy views.

#### Scenario: Gallery card heights predicted without DOM reflow

- **WHEN** the gallery grid renders artwork cards with variable-length titles and descriptions
- **THEN** the system SHALL use Pretext to calculate text height for each card
- **AND** card heights MUST be determined before DOM insertion to prevent layout thrashing
- **AND** the masonry/grid layout MUST use Pretext-computed heights for positioning

#### Scenario: Bid feed uses virtual scroll with Pretext heights

- **WHEN** the auction room bid feed displays a growing list of bid entries
- **THEN** the system SHALL use Pretext to predict each bid entry's rendered height
- **AND** the virtual scroll container MUST use Pretext heights for row positioning
- **AND** no DOM measurement calls SHALL occur during scroll events

---

### Requirement: Dashboard Route Registration

The system SHALL register authenticated routes under the `/dashboard` path prefix in the React router. Dashboard routes SHALL be wrapped in a `<RequireAuth>` component that enforces authentication before rendering.

#### Scenario: Dashboard routes registered

- **WHEN** the React application initializes its router
- **THEN** the following routes SHALL be registered:
- **AND** `/dashboard` rendering the DashboardOverview view
- **AND** `/dashboard/artworks` rendering the ArtworkManagement view
- **AND** `/dashboard/artworks/new` rendering the ArtworkCreateForm view
- **AND** `/dashboard/artworks/:id/edit` rendering the ArtworkEditForm view
- **AND** `/dashboard/profile` rendering the ProfileEditor view
- **AND** all dashboard routes SHALL be nested under a `<RequireAuth>` wrapper

---

### Requirement: Navigation Artist Link

The system SHALL display a "Dashboard" link in the main navigation bar when the current user is an authenticated artist. The link SHALL navigate to `/dashboard`.

#### Scenario: Artist sees dashboard link

- **WHEN** an authenticated user with an artist profile views any page
- **THEN** the navigation bar SHALL include a "Dashboard" link positioned before any auth-related links
- **AND** the link SHALL navigate to `/dashboard`

#### Scenario: Non-artist does not see dashboard link

- **WHEN** a non-authenticated user or an authenticated user without an artist profile views any page
- **THEN** the navigation bar SHALL NOT include a "Dashboard" link

---

### Requirement: useCurrentUser Hook

The system SHALL provide a `useCurrentUser` React hook that fetches the current user's authentication state from `GET /auth/me` and caches the result for the session. The hook SHALL return the user object (including artist profile if present), loading state, and an error state.

#### Scenario: Hook returns authenticated user

- **WHEN** `useCurrentUser` is called and the user has a valid session cookie
- **THEN** the hook SHALL return `{ user: { id, email, role, artist: { id, name } }, loading: false, error: null }`

#### Scenario: Hook returns unauthenticated state

- **WHEN** `useCurrentUser` is called and no valid session cookie exists
- **THEN** the hook SHALL return `{ user: null, loading: false, error: null }`

#### Scenario: Hook caches result

- **WHEN** `useCurrentUser` is called multiple times during a session
- **THEN** the hook SHALL make only one `GET /auth/me` request and return the cached result for subsequent calls

---

### Requirement: Mode-Aware Auction Room

The system SHALL render a mode-specific UI in the auction room based on the auction's `mode` field received from the channel join state. The `AuctionRoomView` SHALL branch to one of four sub-components: `TimedAuctionRoom`, `DropRoom`, `OpenBiddingRoom`, or `FixedPriceRoom`.

#### Scenario: Timed auction renders timer and bid form

- **WHEN** a buyer enters an auction room for a `timed` mode auction
- **THEN** the system SHALL render the existing timed auction interface: countdown timer, current bid display, bid input form, and bid history

#### Scenario: Live drop renders queue and claim interface

- **WHEN** a buyer enters an auction room for a `live_drop` mode auction that is `scheduled`
- **THEN** the system SHALL render a waiting room with: queue join button, the buyer's queue position (if joined), total queue size, and a countdown to drop start time
- **AND WHEN** the drop transitions to `active`, the system SHALL render: a "Claim" button, remaining inventory count, and a sold-out indicator when inventory reaches zero

#### Scenario: Open bidding renders bid form without timer

- **WHEN** a buyer enters an auction room for an `open_bidding` mode auction
- **THEN** the system SHALL render: current bid display, bid input form, bid history, and a status indicator showing "Open — Artist will close"
- **AND** the system SHALL NOT render a countdown timer

#### Scenario: Fixed price renders buy button

- **WHEN** a buyer enters an auction room for a `fixed_price` mode auction
- **THEN** the system SHALL render: the fixed price amount, a "Buy Now" button, remaining inventory count, and a sold-out indicator when inventory reaches zero
- **AND** the system SHALL NOT render a bid input form or bid history

---

### Requirement: Inventory Indicator

The system SHALL display a real-time inventory counter for `live_drop` and `fixed_price` auctions. The counter SHALL update on `claim:success` and `purchase:success` channel events.

#### Scenario: Inventory decrements in real-time

- **WHEN** a `claim:success` or `purchase:success` event is received on the auction channel
- **THEN** the inventory count display SHALL update to the new remaining count
- **AND** the update SHALL animate using a CSS `scale` transform (pop effect) with `--animation-duration-fast` timing

#### Scenario: Inventory reaches zero

- **WHEN** the inventory count reaches zero
- **THEN** the system SHALL display "Sold Out" in place of the inventory counter
- **AND** the "Claim" or "Buy Now" button SHALL be disabled
- **AND** the disabled button text SHALL change to "Sold Out"

---

### Requirement: Artist Close Button

The system SHALL display a "Close Auction" button in the `OpenBiddingRoom` when the current user is the owning artist. The button SHALL send a `close` event on the auction channel.

#### Scenario: Artist sees close button

- **WHEN** the owning artist enters an open bidding auction room
- **THEN** the system SHALL render a "Close Auction" button below the bid form
- **AND** the button SHALL be styled distinctly (using `--color-text-secondary` border) to differentiate from the bid submit button

#### Scenario: Artist closes the auction

- **WHEN** the owning artist clicks "Close Auction"
- **THEN** the system SHALL send a `close` event on the auction channel
- **AND** the button SHALL show a loading state during the request
- **AND** on success, the auction status SHALL update to "closing" and the bid form SHALL be disabled

#### Scenario: Non-artist does not see close button

- **WHEN** a buyer (non-artist) enters an open bidding auction room
- **THEN** the system SHALL NOT render the "Close Auction" button
