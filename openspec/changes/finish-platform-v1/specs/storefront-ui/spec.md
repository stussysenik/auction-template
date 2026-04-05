# storefront-ui (delta)

Modifications and additions to the storefront UI for PWA installability, page transitions, component wiring, navigation, error handling, and real data integration.

**Capability**: `storefront-ui`
**Service**: React (Vite) PWA

---

## ADDED Requirements

### Requirement: PWA Manifest

The application SHALL serve a valid Web App Manifest (`manifest.json`) that enables browser installability. The manifest SHALL be linked from `index.html` and SHALL declare the application name, display mode, theme colors, and icon assets.

#### Scenario: Manifest linked and valid

- **WHEN** the application loads in a supported browser
- **THEN** the HTML SHALL include `<link rel="manifest" href="/manifest.json">`
- **AND** the manifest SHALL contain `name`, `short_name`, `start_url: "/"`, `display: "standalone"`, `theme_color`, `background_color`, and at least one icon entry
- **AND** the browser SHALL show an install prompt or add-to-homescreen option

#### Scenario: Service worker registered

- **WHEN** the application loads and the browser supports service workers
- **THEN** the `main.tsx` entry point SHALL register the service worker from `sw.ts`
- **AND** the service worker SHALL become active and start intercepting fetch requests
- **AND** the application SHALL be detectable as a PWA via Chrome DevTools Lighthouse audit

---

### Requirement: Navigation Component

The application SHALL render a shared navigation bar on every page containing the application identity (logo text) and primary navigation links.

#### Scenario: Navigation renders on all pages

- **WHEN** any route in the application is loaded
- **THEN** the `Navigation` component SHALL render at the top of the page
- **AND** SHALL display the text "AUCTION" styled with `--font-size-xl` and `letter-spacing: 0.05em`
- **AND** SHALL display navigation links: "Gallery" (path: `/`), "Artists" (path: TBD)
- **AND** the background SHALL use `var(--color-surface)` with `border-bottom: 1px solid var(--color-border)`

#### Scenario: Navigation responsive on mobile

- **WHEN** the viewport is below `--bp-sm` (640px)
- **THEN** the navigation SHALL adapt to a compact layout (stacked or hamburger)
- **AND** all navigation links SHALL remain accessible
- **AND** touch targets SHALL be at least 44x44px

---

### Requirement: Error Boundary

The application SHALL wrap its route tree in a React error boundary that catches rendering errors and displays a styled fallback UI instead of a blank screen.

#### Scenario: Rendering error caught

- **WHEN** a React component throws during rendering
- **THEN** the `ErrorBoundary` component SHALL catch the error
- **AND** render a fallback UI displaying "Something went wrong" in `--font-size-lg` using `--color-text-secondary`
- **AND** display a "Return to Gallery" link that navigates to `/`
- **AND** log the error to the console for debugging

---

### Requirement: Offline Fallback Page

The application SHALL provide a styled offline fallback page that the service worker serves when the user is offline and navigates to an uncached route.

#### Scenario: Offline navigation to uncached page

- **WHEN** the user is offline and navigates to a page that is not in the service worker cache
- **THEN** the service worker SHALL serve an offline fallback page
- **AND** the page SHALL display "You're offline" using `--color-text-secondary` and `--font-size-lg`
- **AND** the page SHALL use the same design tokens and navigation as the online app shell

---

### Requirement: Real Data Integration

All views SHALL fetch data from the live Rails and Phoenix APIs instead of using mock or hardcoded data.

#### Scenario: Gallery loads from API

- **WHEN** the gallery page loads
- **THEN** the `Gallery` component SHALL fetch artworks from `GET /api/artworks`
- **AND** render Boneyard skeleton placeholders during the fetch
- **AND** replace skeletons with real `ArtworkCard` components when data arrives
- **AND** display an error state if the fetch fails

#### Scenario: Artwork detail loads colors from API

- **WHEN** the artwork detail page loads
- **THEN** the `ArtworkDetail` view SHALL fetch the 32-color palette from `GET /api/artworks/:id/colors`
- **AND** render the `ColorPalette` component with the returned color data
- **AND** display a loading state for the palette while colors are being fetched

#### Scenario: Auction room connects to WebSocket

- **WHEN** the auction room view loads for an active auction
- **THEN** the `AuctionRoomView` SHALL establish a WebSocket connection to `ws://<phoenix_host>/socket/websocket`
- **AND** join the `auction:<id>` channel
- **AND** render the current auction state from the channel join reply
- **AND** subscribe to `bid:new`, `status:changed`, and `extended` events for real-time updates

#### Scenario: Bid submission through WebSocket

- **WHEN** a buyer submits a bid in the auction room
- **THEN** the `BidForm` SHALL push a `new_bid` event with `{ amount: <value> }` to the Phoenix channel
- **AND** disable the submit button while the request is in flight
- **AND** re-enable the submit button after the server replies (success or error)
- **AND** display any error message from the server (e.g., "Bid must be at least X cents")

## MODIFIED Requirements

### Requirement: Gallery Grid View

#### Scenario: Pretext measures card heights

- **WHEN** the gallery grid renders artwork cards with variable-length titles and descriptions
- **THEN** the system SHALL use Pretext (`@chenglou/pretext`) to calculate text height for each card before DOM insertion
- **AND** card heights SHALL be set explicitly to prevent layout thrashing during scroll
- **AND** if Pretext measurement fails, the system SHALL fall back to a CSS `min-height` from the token system

### Requirement: Design Token System

#### Scenario: View Transitions API enabled for navigation

- **WHEN** a buyer clicks a link to navigate between pages (e.g., gallery to artwork detail)
- **THEN** the system SHALL use `document.startViewTransition()` where supported by the browser
- **AND** the outgoing page SHALL fade out using CSS `opacity: 1 → 0` over `--animation-duration-base`
- **AND** the incoming page SHALL fade in using CSS `opacity: 0 → 1` over `--animation-duration-base`
- **AND** browsers without View Transitions support SHALL navigate instantly without animation