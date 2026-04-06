# Mock Data Layer

Comprehensive mock data system using real MillerScottie (MLSC Studio) content. Expands the existing `packages/ui/src/lib/mock.ts` from 8 artworks to the full catalogue of 30 paintings sourced from the Cargo CDN (`freight.cargo.site`). The mock layer covers every data shape consumed by the platform — artworks, artist profile, dashboard stats, admin stats, auction records, payment history, and user list — so every page renders fully without a live backend. This data also serves as the seed data template for any new white-label deployment.

## ADDED Requirements

### Requirement: Full 30-Artwork Catalogue

The mock layer SHALL contain all 30 MillerScottie paintings as entries in `MOCK_ARTWORKS` and `MOCK_ARTWORK_DETAILS`. Each artwork MUST include: `id`, `title`, `description`, `medium`, `dimensions`, `year`, `image_url` (Cargo CDN), `artist`, `current_price`, `status`, and `auction` (or `null`). Prices MUST fall within the $500–$25,000 range.

#### Scenario: Gallery renders 30 artworks without backend

- **WHEN** the gallery page (`/`) loads and the Rails API is unreachable
- **THEN** the UI SHALL render exactly 30 artwork cards sourced from `MOCK_ARTWORKS`
- **AND** each card MUST display the Cargo CDN image URL, title, artist name, current price, and status badge
- **AND** no empty card slots SHALL appear in the grid.

#### Scenario: Artwork detail renders full metadata without backend

- **WHEN** a user navigates to `/artworks/:id` for any id in 1–30 and the API is unreachable
- **THEN** the UI SHALL render the full artwork detail view from `MOCK_ARTWORK_DETAILS[id]`
- **AND** the description, medium, dimensions, year, and bid history MUST all be populated
- **AND** artworks with `auction: null` MUST display a "Not currently listed" state rather than a bidding panel.

#### Scenario: Price range enforced across catalogue

- **WHEN** the mock data is loaded
- **THEN** every `current_price` value in `MOCK_ARTWORKS` SHALL be greater than or equal to 500
- **AND** every `current_price` SHALL be less than or equal to 25,000
- **AND** prices MUST reflect realistic tier distribution — lower for digital works, higher for large-format oils.

---

### Requirement: Artist Profile

The mock layer SHALL export a complete `MockArtist` record for MillerScottie. The artist profile MUST include: `id`, `name`, `slug`, `bio`, `nationality`, `social_links`, and the full `artworks` array.

#### Scenario: Artist profile page renders without backend

- **WHEN** a user navigates to `/artists/millerscottie` and the API is unreachable
- **THEN** the UI SHALL render the artist profile using `MOCK_ARTISTS[0]`
- **AND** the bio MUST read "Art, Feelings, More." as the short form tagline
- **AND** the full bio MUST describe Sim as a Thai-American expressionist painter, graphic designer, and co-founder of Wholesome Era
- **AND** social links MUST include at minimum Instagram and the Cargo portfolio URL.

#### Scenario: Artists index renders without backend

- **WHEN** a user navigates to `/artists` and the API is unreachable
- **THEN** the UI SHALL render the artist index grid using `MOCK_ARTISTS`
- **AND** each artist card MUST show name, nationality, and artwork count.

---

### Requirement: Dashboard Stats

The mock layer SHALL export a `MOCK_DASHBOARD_STATS` object covering all stat cards shown on the artist dashboard Overview page.

#### Scenario: Dashboard overview renders realistic stats without backend

- **WHEN** an authenticated artist views the dashboard Overview page and the API is unreachable
- **THEN** the UI SHALL display stats sourced from `MOCK_DASHBOARD_STATS`
- **AND** the following fields MUST be present: `total_sales`, `active_auctions`, `total_artworks`, `total_revenue`, `pending_payouts`, `completed_orders`
- **AND** all numeric values MUST be positive integers or dollar amounts consistent with a real mid-volume artist.

---

### Requirement: Admin Stats

The mock layer SHALL export a `MOCK_ADMIN_STATS` object covering all stat cards shown on the admin Overview page.

#### Scenario: Admin overview renders realistic stats without backend

- **WHEN** an admin views the admin Overview page and the API is unreachable
- **THEN** the UI SHALL display stats sourced from `MOCK_ADMIN_STATS`
- **AND** the following fields MUST be present: `total_artists`, `total_artworks`, `total_auctions`, `total_revenue`, `total_users`, `active_auctions`, `pending_payouts`
- **AND** `total_artworks` MUST equal 30 (matching the catalogue size)
- **AND** `total_artists` MUST equal 1 (MillerScottie is the sole artist in the launch catalogue).

---

### Requirement: Auction Records — All Four Modes

The mock layer SHALL include at least one auction record for each of the four supported auction modes: `timed`, `drop`, `open`, and `fixed`. Auction records MUST be exported as `MOCK_AUCTIONS`.

#### Scenario: Timed auction mock data

- **WHEN** the auction room for a timed auction loads without backend
- **THEN** the auction record MUST contain: `id`, `mode: "timed"`, `artwork_id`, `current_price`, `min_increment`, `time_remaining` (positive integer, seconds), `status: "active"`, and `bid_history`
- **AND** `bid_history` MUST contain at least 3 entries with realistic bidder aliases and timestamps.

#### Scenario: Drop auction mock data

- **WHEN** the auction room for a drop auction loads without backend
- **THEN** the auction record MUST contain: `id`, `mode: "drop"`, `artwork_id`, `drop_price`, `quantity`, `quantity_remaining`, `drop_starts_at`, and `status`
- **AND** `quantity_remaining` MUST be less than `quantity` to simulate a partially-claimed drop.

#### Scenario: Open bidding mock data

- **WHEN** the auction room for an open bidding session loads without backend
- **THEN** the auction record MUST contain: `id`, `mode: "open"`, `artwork_id`, `current_price`, `min_increment`, `status: "active"`, and `bid_history` with at least 5 entries
- **AND** the bid history MUST show ascending amounts over descending timestamps.

#### Scenario: Fixed price mock data

- **WHEN** the fixed price artwork page loads without backend
- **THEN** the auction record MUST contain: `id`, `mode: "fixed"`, `artwork_id`, `price`, `status: "active"`
- **AND** no bid history field SHALL be present on fixed-price auction records.

---

### Requirement: Payment and Transaction History

The mock layer SHALL export `MOCK_PAYMENTS` — an array of payment/transaction records covering the range of payment statuses.

#### Scenario: Payment history tab renders without backend

- **WHEN** an artist views the Payments tab on their dashboard and the API is unreachable
- **THEN** the UI SHALL display at least 5 payment records sourced from `MOCK_PAYMENTS`
- **AND** each record MUST include: `id`, `artwork_title`, `buyer_alias`, `amount`, `status`, `created_at`, `payout_status`
- **AND** the following statuses MUST each appear at least once: `authorized`, `captured`, `payout_failed`
- **AND** at least one payment MUST be linked to an artwork with `status: "sold"`.

---

### Requirement: User List for Admin

The mock layer SHALL export `MOCK_USERS` — an array of user records for the admin Users page.

#### Scenario: Admin users page renders without backend

- **WHEN** an admin views the Users page and the API is unreachable
- **THEN** the UI SHALL render a table sourced from `MOCK_USERS`
- **AND** each user record MUST include: `id`, `email`, `role`, `created_at`, `last_login_at`
- **AND** at least one user of each role MUST be present: `buyer`, `artist`, `admin`
- **AND** the list MUST contain at least 8 users to demonstrate a realistic populated table.

---

### Requirement: Graceful API Fallback

Every data-fetching hook and service function SHALL attempt the live API first and fall back to the corresponding mock data on any network or HTTP error. The fallback MUST be transparent to the component — the same data shape MUST be returned regardless of source.

#### Scenario: API success returns live data

- **WHEN** a component fetches data and the API responds with HTTP 200
- **THEN** the live API response data SHALL be returned to the component
- **AND** no mock data SHALL be mixed into the response.

#### Scenario: API error triggers mock fallback

- **WHEN** a component fetches data and the API responds with any error (4xx, 5xx, network timeout, CORS failure)
- **THEN** the system SHALL catch the error silently
- **AND** return the corresponding mock data entry to the component
- **AND** the UI MUST render as if the API had responded — no error screen, no spinner stuck
- **AND** a `console.warn` MUST be emitted identifying which mock fallback was activated (e.g., `[mock] API unavailable — using MOCK_ARTWORKS`).

#### Scenario: Offline first load

- **WHEN** the app loads with no network connectivity (Rails API and Phoenix both unreachable)
- **THEN** every page the user navigates to SHALL render using mock data
- **AND** no unhandled promise rejections SHALL appear in the browser console.

---

### Requirement: Simulated Network Delay

All mock data access MUST pass through the existing `delay()` helper (200–500ms randomised) to produce realistic loading states during development and demo mode.

#### Scenario: Loading skeletons appear during mock fetch

- **WHEN** a component initiates a mock data fetch
- **THEN** the component SHALL enter its loading state for the duration of the simulated delay
- **AND** loading skeleton or spinner MUST be visible to the user during this window
- **AND** after the delay resolves, the mock data MUST appear without a layout shift.

#### Scenario: Delay is randomised within bounds

- **WHEN** the `delay()` helper is called with no arguments
- **THEN** the resolved delay SHALL be between 200ms and 700ms
- **AND** successive calls MUST NOT produce identical delays (randomisation MUST be applied each call).
