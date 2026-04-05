## 1. Rails API — Artwork Lifecycle Endpoints

- [x] 1.1 Add `POST /api/artworks/:id/publish` endpoint: validates artwork has images + required fields + auction_mode, transitions status from `draft` to `listed`, emits `artwork:listed` event to Redis pub/sub. Returns 422 with specific errors if validation fails, 403 if not owner. Add route in `config/routes.rb` and action in `ArtworksController`.
- [x] 1.2 Add `POST /api/artworks/:id/archive` endpoint: transitions status from `listed` to `archived`. Returns 422 if not listed, 403 if not owner. Add route and controller action alongside publish.
- [x] 1.3 Update `GET /api/artworks` to return all statuses (including drafts) when the requesting user is the owning artist. Public/non-owner requests continue to see only `listed` artworks. Modify the `index` action in `ArtworksController` to check `current_user&.artist_id`.

## 2. React — Auth Infrastructure

- [x] 2.1 Create `useCurrentUser` hook in `packages/ui/src/hooks/useCurrentUser.ts`: fetches `GET /auth/me`, caches result in React state, returns `{ user, loading, error }`. User object includes `{ id, email, role, artist: { id, name } | null }`.
- [x] 2.2 Create `RequireAuth` component in `packages/ui/src/components/RequireAuth.tsx`: wraps children, uses `useCurrentUser`, redirects to `/` if unauthenticated, shows "Create artist profile" message if authenticated but no artist profile.

## 3. React — Dashboard Layout & Routing

- [x] 3.1 Create `DashboardLayout` component in `packages/ui/src/components/DashboardLayout.tsx` with CSS Module: CSS Grid sidebar (240px) + content area, sidebar collapses to horizontal nav at < 768px. Sidebar links: Overview (`/dashboard`), Artworks (`/dashboard/artworks`), Profile (`/dashboard/profile`). Active link styling via `--color-text` vs `--color-text-secondary`.
- [x] 3.2 Register dashboard routes in `App.tsx`: `/dashboard`, `/dashboard/artworks`, `/dashboard/artworks/new`, `/dashboard/artworks/:id/edit`, `/dashboard/profile`. All nested under `<RequireAuth>` + `<DashboardLayout>`. Import placeholder view components.
- [x] 3.3 Update `Navigation` component to show "Dashboard" link when `useCurrentUser` returns an artist user. Link positioned before auth links.

## 4. React — Dashboard Overview View

- [x] 4.1 Create `DashboardOverview` view in `packages/ui/src/views/DashboardOverview.tsx` with CSS Module: fetches `GET /api/dashboard`, renders 4 stat cards (Active Listings, Ongoing Auctions, Revenue, Sales) in 2x2 grid on mobile / single row on desktop. Values use `--font-size-xl`, labels use `--font-size-sm`. Empty state shows zeroes and "Create your first listing" link.
- [x] 4.2 Add "Recent Sales" section below stats: displays up to 5 most recent completed sales from the dashboard response. Each entry shows artwork title, relative date, and formatted amount. Shows "No sales yet" when empty.

## 5. React — Artwork Management View

- [x] 5.1 Create `ArtworkManagement` view in `packages/ui/src/views/ArtworkManagement.tsx` with CSS Module: fetches artist's artworks from `GET /api/artworks?artist_id={id}`, renders filter buttons (All, Draft, Listed, Sold, Archived), displays artwork rows with thumbnail, title, status badge, price, and action buttons (Edit, Publish/Archive). "New Artwork" button links to `/dashboard/artworks/new`.
- [x] 5.2 Implement publish and archive actions in the artwork list: "Publish" button on draft artworks calls `POST /api/artworks/:id/publish`, "Archive" button on listed artworks calls `POST /api/artworks/:id/archive`. Show loading state on button during request, update status badge on success, show error message on failure.

## 6. React — Artwork Creation Form

- [x] 6.1 Create `ArtworkCreateForm` view in `packages/ui/src/views/ArtworkCreateForm.tsx` with CSS Module: form with fields for title (text), description (textarea), medium (select: oil, acrylic, watercolor, mixed media, digital, photography, sculpture, print, ink, charcoal), year (number), width (number, cm), height (number, cm), starting price (currency input in cents), image URL (text, at least one). Uses `useReducer` for form state.
- [x] 6.2 Add auction mode selector to the creation form: radio group for timed/live_drop/open_bidding/fixed_price. Conditionally render: duration input for timed, inventory count for live_drop and fixed_price, info text for open_bidding. Validate mode-specific fields.
- [x] 6.3 Add client-side validation: required field checks, inline error messages next to invalid fields, focus first invalid field on submit. On valid submit, call `POST /api/artworks`, redirect to `/dashboard/artworks` on success.

## 7. React — Artwork Edit Form

- [x] 7.1 Create `ArtworkEditForm` view in `packages/ui/src/views/ArtworkEditForm.tsx` with CSS Module: fetches `GET /api/artworks/:id`, pre-populates all form fields (reuses same form structure as creation), validates ownership. On submit, calls `PATCH /api/artworks/:id`, redirects to `/dashboard/artworks` on success.

## 8. React — Profile Editor

- [x] 8.1 Create `ProfileEditor` view in `packages/ui/src/views/ProfileEditor.tsx` with CSS Module: fetches artist profile, renders form with name (text, required), bio (textarea, max 2000 chars with live character counter), nationality (select with ISO 3166-1 alpha-2 codes), profile image URL (text, optional). On submit, calls `PATCH /api/artists/:id`, shows "Profile updated" confirmation without redirect.

## 9. Tests

- [x] 9.1 Add Rails request specs for publish and archive endpoints: test happy paths (draft→listed, listed→archived), validation failures (missing fields, wrong status), authorization (non-owner gets 403). Add request spec for artist-scoped artwork index (owner sees drafts, public sees only listed).
- [x] 9.2 Add Playwright E2E tests in `e2e/`: artist dashboard smoke test (authenticated artist sees stats), artwork creation flow (fill form → submit → appears in list as draft), publish flow (draft → listed), archive flow (listed → archived), profile edit flow.
