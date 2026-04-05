# storefront-ui

Delta spec for storefront-ui capability — adds authenticated artist routes, navigation updates, and route guards for the dashboard.

---

## ADDED Requirements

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

### Requirement: Navigation Artist Link

The system SHALL display a "Dashboard" link in the main navigation bar when the current user is an authenticated artist. The link SHALL navigate to `/dashboard`.

#### Scenario: Artist sees dashboard link

- **WHEN** an authenticated user with an artist profile views any page
- **THEN** the navigation bar SHALL include a "Dashboard" link positioned before any auth-related links
- **AND** the link SHALL navigate to `/dashboard`

#### Scenario: Non-artist does not see dashboard link

- **WHEN** a non-authenticated user or an authenticated user without an artist profile views any page
- **THEN** the navigation bar SHALL NOT include a "Dashboard" link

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
