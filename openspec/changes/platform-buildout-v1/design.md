## Context

The auction-template is a white-label auction platform (React 19 + Vite + Rails + Phoenix). The Lightning theme was applied across all 33+ CSS modules but needs to evolve into the **Glyph Design System** — a refined token set that keeps the light canvas + electric green core but adds back rounded corners (6/10/14/20pt radius scale), subtle shadows (soft/medium/sheet), and a polished spacing scale. The accent shifts from #00FF47 to #39FF14 (neon electric green).

MillerScottie (MLSC Studio) is the flagship client. The `mlsc-website` repo (github.com/stussysenik/mlsc-website) is a documentation stub that will be repurposed as the MLSC Studio deployment. Content from mlscstudio.com (30 paintings, artist bio, graphics archive, sketchbooks) will be migrated there. The puzzle game (github.com/stussysenik/mlsc-studio-puzzle-game) will be integrated as a `/play` route.

**Current state:** Gallery, ArtworkDetail, and ArtistPage render with mock data. Dashboard/Admin pages exist but show empty/error states without Rails. No auction page, payment UI, auth UI, or artists index exists. Stripe backend is fully implemented but has zero frontend.

## Goals / Non-Goals

**Goals:**
- Evolve design tokens from Lightning → Glyph Design System (radius, shadows, accent color, spacing)
- Build focused auction page (`/auctions/:id`) with all 4 mode controls
- Make dashboard + admin pages launchable with comprehensive mock data (real MillerScottie content)
- Add payment UI (Stripe Connect onboarding, checkout, payment history)
- Add auth UI (magic link login flow)
- Add `/artists` index page
- Layout alignment pass — borders, grid, spacing snap to Glyph token grid
- Establish `mlsc-website` repo as the MLSC Studio deployment
- Migrate puzzle game into `mlsc-studio`

**Non-Goals:**
- Full-stack backend changes (Rails/Phoenix work beyond CORS config)
- Real-time WebSocket auction implementation (existing Phoenix channels stay as-is)
- Internationalization
- Custom fonts (Gravity Variable, Cormorant Garamond) — those are MLSC-specific, not white-label
- Mobile native apps

## Decisions

### 1. Glyph Design System replaces Lightning tokens

**Decision:** Update `base.css` tokens to match Glyph spec.

| Token | Lightning | Glyph |
|---|---|---|
| `--color-accent` | `#00FF47` | `#39FF14` |
| `--color-border` | `#E8E8E8` | `#E0E0E0` |
| `--color-text-secondary` | `#8C8C8C` | `#6B6B6B` |
| `--color-surface-elevated` | `#FFFFFF` | `#EBEBEB` (surfaceAlt) |
| `--radius-sm/md/lg` | `0px` | `6px / 10px / 14px` |
| `--radius-xl` | (new) | `20px` |
| `--radius-pill` | (new) | `999px` |
| `--shadow-sm` | `none` | `0 2px 8px rgba(0,0,0,0.06)` |
| `--shadow-md` | `none` | `0 4px 16px rgba(0,0,0,0.1)` |
| `--shadow-lg` | `none` | `0 -4px 24px rgba(0,0,0,0.12)` |
| `--space-md` | `1rem (16px)` | `0.75rem (12px)` |

**Why over keeping Lightning flat:** The Glyph system is the finalized design language — iA Writer × Things × Heron Preston. Radius and shadows add depth without losing the clean typographic focus. This is the white-label default that ships.

### 2. Mock data uses real MillerScottie content

**Decision:** Expand `lib/mock.ts` with all 30 paintings from the Cargo CDN (freight.cargo.site URLs), real artist bio, realistic auction/payment data. This is both the dev-mode fallback AND the seed data template.

**Why:** A white-label platform proves itself with real content. Generic "Lorem ipsum" mock data doesn't demonstrate the product. New deployments clone this data pattern and swap their own content.

**Alternatives considered:**
- MSW (Mock Service Worker) — too heavy for the fallback pattern already working
- Separate fixture files — adds complexity; single `mock.ts` with typed data is cleaner

### 3. Auction page is a unified single-artwork focus layout

**Decision:** `/auctions/:id` renders as a two-panel layout: artwork image (left/top) + auction controls (right/bottom). The controls panel adapts based on `auction_mode`:
- **Timed:** countdown timer + bid form + bid history
- **Live Drop:** queue position + claim button + inventory indicator
- **Open Bidding:** bid form + bid history + "artist will close" indicator
- **Fixed Price:** price display + "Buy Now" button + inventory

All modes share the same page shell and artwork display. Only the controls panel swaps.

**Why over separate room pages:** The current 4 separate room components create fragmented UX. A unified page with a mode-switching controls panel is cleaner and more maintainable. The existing room components become the controls panel content.

### 4. `mlsc-website` repo becomes MLSC Studio deployment

**Decision:** Clone `stussysenik/mlsc-website`, restructure it as:
```
mlsc-studio/
├── config/
│   └── site.json          # Artist name, branding, CDN paths, feature flags
├── content/
│   ├── paintings/          # Painting metadata (titles, descriptions, prices)
│   └── pages/              # About, contact copy
├── puzzle-game/            # Migrated from mlsc-studio-puzzle-game (SvelteKit)
├── docker-compose.yml      # Points to auction-template services
├── Makefile                # Dev/deploy commands
└── README.md
```

The `auction-template` is consumed as a git submodule or linked via Docker Compose. Config in `site.json` drives the theme, content, and feature flags. The puzzle game stays SvelteKit and runs as a separate service at `/play` (reverse-proxied).

**Why submodule over fork:** Forks diverge. A submodule keeps the template upgradeable. Config-driven customization means zero code duplication.

**Why keep puzzle game as SvelteKit:** It's a complete, tested, deployed app. Rewriting in React has zero business value. Run it as-is, proxy `/play` to the Svelte app.

### 5. Payment UI architecture

**Decision:** Three new components:
1. **StripeOnboarding** — in artist dashboard, calls `POST /api/stripe/onboard`, redirects to Stripe Express onboarding, handles return via `GET /api/stripe/onboard/complete`
2. **CheckoutFlow** — on auction page, creates PaymentIntent via the existing backend, renders Stripe Elements for card input, handles confirmation
3. **PaymentHistory** — new dashboard tab showing artist's payment/payout history from `GET /api/payments`

**Why Stripe Elements over Checkout Sessions:** Elements give us control over the UI to match Glyph design system. Checkout Sessions redirect to Stripe-hosted pages, breaking the brand experience.

### 6. Auth UI — minimal magic link flow

**Decision:** Single `/login` page: email input → "Check your email" state → `/auth/verify?token=...` redirect handles the rest. No password, no OAuth. The existing Rails endpoints handle everything.

**Why minimal:** The backend already does magic link auth. The UI just needs an email input and a status message. Over-engineering this adds zero value.

## Risks / Trade-offs

- **[Cargo CDN dependency]** → Mock data uses `freight.cargo.site` URLs for images. If Cargo blocks hotlinking, images break. Mitigation: download and self-host images as part of mlsc-studio content migration.
- **[Glyph token migration breaks existing components]** → Adding radius and shadows back means every CSS module needs updates. Mitigation: Token changes in `base.css` propagate automatically via CSS custom properties — most components just work. Only components with hardcoded `border-radius: 0` or explicit shadow overrides need manual fixes.
- **[Puzzle game integration complexity]** → Running SvelteKit alongside React adds deployment complexity. Mitigation: Keep them as separate services, reverse-proxy `/play`. Simple, no build-time coupling.
- **[Stripe frontend without backend running]** → Payment UI needs Rails for real Stripe calls. Mitigation: Mock Stripe responses in the same mock data layer. Payment UI renders and is testable without backend.
