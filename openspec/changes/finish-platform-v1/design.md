## Context

The white-label auction platform has been scaffolded end-to-end across three services (Phoenix, Rails, React) with PostgreSQL and Redis. Every route exists, every model and migration is in place, every component has a Storybook story, and the CI pipeline runs lint, type-check, unit, component, and E2E stages.

What exists is a working skeleton. What is missing is the connective tissue that turns three independent services into one integrated platform, and the proof points that validate the architectural moat:

- **GenServer crash recovery** is coded but not verified end-to-end
- **Redis pub/sub** is configured in docker-compose but no events flow between Phoenix and Rails
- **PWA installability** has a service worker file (`sw.ts`) but no `manifest.json`, no icon assets, and no registration in the app entry point
- **View Transitions API** is designed in tokens but not wired into React Router navigation
- **Pretext text measurement** has a lib shim but is not consumed by any component
- **White-label theming** has token files but no override file proving the swap works
- **Cross-service auth** has the shared secret configured but Phoenix channel authentication is not verified against Rails-issued cookies
- **Seed data** has 5 artwork images in `auction-items-images/` but no seed script extracts colors and loads them

This change closes every one of those gaps. No new services. No new dependencies. No new architectural patterns. Just wiring and proof.

## Goals / Non-Goals

**Goals:**

- Wire Redis pub/sub between Phoenix and Rails so auction lifecycle events flow across service boundaries
- Prove GenServer crash recovery preserves all bids and auction state
- Make the React PWA installable (valid manifest, registered service worker, icons)
- Implement View Transitions API for page navigation
- Wire Pretext into GalleryGrid for zero-DOM-reflow card height prediction
- Prove white-label theming with an inverted theme override file
- Add Navigation and ErrorBoundary components to the React app
- Verify Phoenix channel auth reads Rails session cookies
- Create seed data with color extraction for all 5 artworks
- Add health check endpoints to Phoenix and Rails
- Update PROGRESS.md to reflect current reality

**Non-Goals:**

- Native mobile app (Phase 8 of roadmap)
- Multi-tenant architecture (single deployment per collective)
- Live video integration
- AI-powered pricing
- Internationalization
- Search beyond PostgreSQL basic queries

## Decisions

### D1: Redis Pub/Sub Event Protocol

Phoenix owns the auction state machine and broadcasts lifecycle events. Rails subscribes and reacts.

```
Phoenix publishes:
  channel: "auction:events"
  messages:
    - { type: "auction:ended",       auction_id, winner_id, final_price_cents }
    - { type: "auction:extended",    auction_id, new_ends_at }
    - { type: "bid:confirmed",       auction_id, user_id, amount_cents }
    - { type: "auction:state_changed", auction_id, from, to }

Rails subscribes:
  channel: "auction:events"
  handlers:
    - "auction:ended"       → trigger payment flow (create PaymentIntent)
    - "bid:confirmed"       → update dashboard stats cache
    - "auction:state_changed" → sync auction status in local cache
```

**Why JSON over Redis pub/sub:** Both services already share Redis (configured in docker-compose). JSON payloads are inspectable in Redis CLI during debugging. No schema registry overhead needed at this scale.

**Serialization:** Phoenix encodes as JSON via `Jason.encode!/1`. Rails decodes via `JSON.parse`. Both sides use string keys for consistency.

**Error handling:** Rails subscription handler MUST catch and log decode errors without crashing. Phoenix publishing is fire-and-forget — if Rails is down, the event is lost and Rails reconciles on next health check or manual trigger.

### D2: Phoenix Channel Authentication via Shared Cookie

The existing design calls for Phoenix reading Rails-issued session cookies. The implementation path:

```
1. Rails sets cookie via ActiveSupport::MessageVerifier with AUTH_SECRET
2. Cookie contains: { user_id, role, expires_at }
3. Cookie flags: HttpOnly, Secure (in production), SameSite=Lax
4. Phoenix WebSocket upgrade request includes the cookie
5. UserSocket.connect/1 reads the cookie, verifies HMAC-SHA256, extracts user_id
6. Assigns user_id and role to the socket
```

**Verification in `UserSocket`:**

```elixir
def connect(%{"session" => signed_token}, socket, _connect_info) do
  case verify_session_token(signed_token) do
    {:ok, %{user_id: user_id, role: role}} ->
      {:ok, assign(socket, user_id: user_id, role: role)}
    {:error, _reason} ->
      :error
  end
end

defp verify_session_token(token) do
  secret = Application.fetch_env!(:auction, :auth_secret)
  # Verify HMAC-SHA256, decode JSON payload, check expiry
end
```

**Why verify on connect, not on every message:** The WebSocket handshake is the authentication boundary. Once connected, the socket is authenticated for its lifetime. Individual channel joins MAY add additional authorization (e.g., only the owning artist can send `close`).

### D3: PWA Manifest and Service Worker Registration

**manifest.json** (served from `public/manifest.json`):

```json
{
  "name": "Auction",
  "short_name": "Auction",
  "start_url": "/",
  "display": "standalone",
  "theme_color": "#000000",
  "background_color": "#ffffff",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

**Service worker registration** in `main.tsx`:

```typescript
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js');
  });
}
```

**Vite config update:** Add `vite-plugin-pwa` or manually copy `sw.ts` output and `manifest.json` to the build output via the `public/` directory.

**Why manual SW over vite-plugin-pwa:** The existing `sw.ts` already implements the caching strategy. Adding the PWA plugin would rewrite what already works. Instead, compile `sw.ts` separately and place it as a static asset. For v1, simplicity wins.

### D4: View Transitions API Integration

Wrap React Router navigation with View Transitions where the browser supports it:

```typescript
// lib/navigation.ts
export function navigateWithTransition(navigate: NavigateFunction, to: string) {
  if (document.startViewTransition) {
    document.startViewTransition(() => {
      navigate(to);
    });
  } else {
    navigate(to);
  }
}
```

**CSS for the transition:**

```css
::view-transition-old(root) {
  animation: fade-out var(--animation-duration-base) var(--animation-easing);
}
::view-transition-new(root) {
  animation: fade-in var(--animation-duration-base) var(--animation-easing);
}
```

**Why wrap instead of polyfill:** View Transitions API is progressive enhancement. Browsers that don't support it get instant navigation. No polyfill needed. No JavaScript animation library needed.

### D5: Pretext Integration in GalleryGrid

The `lib/pretext.ts` shim already exists. Wire it into `GalleryGrid` for pre-computed card heights:

```
1. On mount, GalleryGrid receives artwork data
2. For each artwork card, call Pretext.prepare(title + artistName, font)
3. Pretext.layout(prepared, cardWidth) → exact text height
4. Set explicit card height via CSS custom property or inline style
5. Render cards at known heights — zero reflow on scroll
```

**Fallback:** If Pretext measurement fails (font not loaded, unexpected input), fall back to CSS `min-height` from tokens. No layout shift, just slightly less optimal spacing.

### D6: White-Label Theme Override Proof

Create `tokens/theme-inverted.css`:

```css
[data-theme="inverted"] {
  --color-surface: #000000;
  --color-on-surface: #ffffff;
  --color-border: #333333;
  --color-accent: #ffffff;
  --color-text: #ffffff;
  --color-text-secondary: #aaaaaa;
}
```

This file proves that:
1. Every visual value in every component references a token
2. Setting one attribute on `<html>` rethemes the entire storefront
3. No component code changes are needed

**Verification:** A Cypress test renders `GalleryGrid` in both default and inverted themes, screenshots each, and asserts pixel differences match expectations.

### D7: Navigation Component

A shared `Navigation` component rendered on every page:

```
┌─────────────────────────────────────────────────┐
│ AUCTION              Gallery  Artists  Dashboard │
│ (logo)                (link)  (link)   (link)    │
└─────────────────────────────────────────────────┘
```

- Logo text uses `--font-size-xl`, `letter-spacing: 0.05em`
- Links use `--font-size-sm`
- Mobile: hamburger menu or stacked layout at `--bp-sm` breakpoint
- Background: `var(--color-surface)`, border-bottom: `1px solid var(--color-border)`
- Component file: `src/components/Navigation.tsx` + `Navigation.module.css`

### D8: ErrorBoundary Component

A React error boundary that catches rendering errors and shows a styled fallback:

```
┌─────────────────────────────────────────┐
│                                         │
│          Something went wrong           │
│                                         │
│    [Return to Gallery]                  │
│                                         │
└─────────────────────────────────────────┘
```

- Fallback uses `--color-text-secondary` and `--font-size-lg`
- "Return to Gallery" button uses `--color-accent` for background
- Component file: `src/components/ErrorBoundary.tsx`
- Wraps the `<Routes>` in `App.tsx`

### D9: Health Check Endpoints

**Phoenix:** `GET /api/health`

```json
{ "status": "ok", "service": "phoenix", "db": "connected", "redis": "connected" }
```

Implementation: ping PostgreSQL via `Repo.query("SELECT 1")`, ping Redis via `Redix.command(:redix, ["PING"])`, return 200 with JSON or 503 with failure details.

**Rails:** `GET /up` already exists (returns 200 if app boots). Enhance to check DB:

```ruby
# Add to health check
ActiveRecord::Base.connection.execute("SELECT 1")
```

**Docker health checks:** Both Dockerfiles already have HEALTHCHECK directives. The Phoenix one references `/api/health` which needs to be created. The Rails one uses `/up` which already exists.

### D10: Seed Data Pipeline

Create `services/rails/db/seeds.rb` that:

1. Creates 3 artists with profiles
2. Creates 5 artworks (one per image in `auction-items-images/`)
3. Runs color extraction on each image
4. Creates auctions in various states (draft, scheduled, active, closed)

Image handling during seed: Copy from `../../auction-items-images/` into ActiveStorage or reference by URL. For seed data, reference the images by path and skip upload processing — just store the path as the URL field.

**Artworks mapping:**

| # | Title | Artist | Medium | Year |
|---|-------|--------|--------|------|
| 01 | Skull Crown | Artist 1 | Oil on canvas | 2025 |
| 02 | Neon Genesis | Artist 1 | Acrylic on wood | 2025 |
| 03 | Fragment Study | Artist 2 | Mixed media | 2024 |
| 04 | Void Portrait | Artist 2 | Oil on canvas | 2025 |
| 05 | Color Field | Artist 3 | Acrylic on canvas | 2024 |

### D11: Cross-Service Integration Test

Add a Phoenix ExUnit test that:

1. Creates an auction via REST API
2. Starts the auction (transition to active)
3. Places bids via GenServer
4. Verifies Redis pub/sub message is published
5. Simulates auction end
6. Verifies the `auction:ended` event payload

Add a Rails RSpec test that:

1. Subscribes to Redis `auction:events` channel
2. Receives an `auction:ended` event
3. Creates a PaymentIntent for the winner
4. Verifies payment record is created

These prove the services actually communicate through Redis, not just that the code exists in isolation.

## Risks / Trade-offs

| Risk | Impact | Mitigation |
|------|--------|------------|
| Redis pub/sub message loss during Rails downtime | Payment not triggered | Rails reconciliation job runs every 5 minutes checking for auctions in `closed` state without a payment record |
| View Transitions API not available in all target browsers | No page animation | Progressive enhancement — navigation works without it |
| Pretext font measurement before font load | Incorrect card heights | Fall back to CSS min-height, recalculate on font load event |
| Seed data images not available in all environments | `db:seed` fails | Images are committed to the repo in `auction-items-images/`; seed script checks file existence before processing |
| Service worker caching stale API responses | Buyers see outdated bids | API routes use network-first strategy (already in sw.ts); only static assets use cache-first |

## Open Questions

1. **Icon assets for PWA manifest**: Need to generate 192x192 and 512x512 icons. Use a simple black square with white "A" text as the default icon? Or use an existing artwork image? Recommend: generate a minimal SVG-to-PNG icon as part of the build.
2. **Redis pub/sub channel naming**: Currently proposing `auction:events` as the single channel for all event types. Should we shard by auction ID for high-volume scenarios? For v1 with ~15 artists, a single channel is sufficient.
3. **Theme switching UX**: Should theme selection persist in localStorage? Or should it always come from server-side artist configuration? Recommend: server-side for v1, localStorage override for development/testing only.