# Admin CMS — Single-Artist Store

> White-label admin for managing artworks, pricing, payments, and store appearance.
> Deploy link → artist sets up → starts selling. Zero technical knowledge required.

## Context

This is a single-artist store instance. Each deployment = one artist's world. The admin manages everything the artist needs: upload work, write about it, set prices, choose auction or fixed-price, configure appearance, connect Stripe, and go live. The public site reflects every change in real-time via live preview.

**Design philosophy**: Silent luxury. rsms restraint. Cargo transparency. Drunk-proof accessibility. If a tipsy artist at their opening can update a price from their phone, it's accessible enough.

**References**: Virgil Abloh's *Figures of Speech*, Samuel Ross / A-COLD-WALL*, MoMA collection hierarchy, Stripe Dashboard money psychology, Cargo site builder.

## Architecture

### Three-Pane Layout (Light Theme)

```
┌─────────────────────────────────────────────────────────┐
│  NAME  › Works › Untitled (FoS)      Auto-saved  [Publish] │
├──────────┬──────────────────────┬────────────────────────┤
│ SITE     │ Title               │ PREVIEW               │
│  Store   │ [Untitled (FoS)   ] │ ┌──────────────────┐  │
│  About   │                     │ │                    │  │
│          │ Artist              │ │   (artwork image)  │  │
│ WORKS    │ [Virgil Abloh     ] │ │          LIVE·4:23 │  │
│ ● FoS   │                     │ ├──────────────────┤  │
│ ○ ACW*  │ Price    Year       │ │ Untitled (FoS)    │  │
│ ◉ Mnmnt │ [$4,200] [2019]    │ │ Virgil Abloh      │  │
│ ○ Pyrex │                     │ │ $4,200   3 bids   │  │
│          │ Mode: [Auction|FP] │ └──────────────────┘  │
│ COMMERCE │                     │                        │
│  Payments│ Content: [MIN|CUR] │ Card | Page | Mobile   │
│          │ Badge: [PM|PM+W]   │                        │
│ STYLE    │                     │                        │
│  Theme   │ Images: [drop zone]│                        │
│          │ Statement: [text]  │                        │
└──────────┴──────────────────────┴────────────────────────┘
```

- **Left tree** (200px): Site hierarchy. Keyboard-first (↑↓ arrows, Enter). Status dots (● live, ○ draft, ◉ sold). Shortcuts (⌘1-4).
- **Center editor** (fluid): All fields for the selected node. Large inputs (44px+ touch targets). Auto-save on every change.
- **Right preview** (320px): Live-updating card/page/mobile preview. Shows exactly what the public sees.

### Content Tree (Nodes)

```
NAME (root)
├── Store Settings (name, tagline, accent color, logo, social links)
├── About / Bio (artist statement, portrait, CV)
├── Works (artworks collection)
│   ├── Artwork 1 (title, artist, images, price, mode, content, badge)
│   ├── Artwork 2
│   └── ...
├── Payments (Stripe Connect status, payout history, bank account)
└── Theme & Style (accent color, typography weight, badge defaults)
```

Every node in the tree maps to an editor view. No page transitions — the editor panel swaps content, preview updates.

## Data Model Changes

### Existing tables (no changes needed)
- `artists` — name, bio, profile_image_url, stripe_account_id, stripe_connect_status
- `artworks` — title, description, medium, year, starting_price_cents, status, auction_mode
- `artwork_images` — image_url, position
- `users` — email, role (admin/artist/buyer)

### New: `store_settings` table (Rails-owned)
```
store_settings
├── id
├── artist_id (FK, unique — one per store instance)
├── store_name (string, default "NAME")
├── tagline (string, nullable)
├── accent_color (string, hex, default "#1a1a1a")
├── logo_url (string, nullable)
├── social_links (jsonb, default {})
├── default_badge_style (enum: "postmark" | "postmark_weight", default "postmark")
├── default_content_level (enum: "minimal" | "curatorial" | "editorial", default "minimal")
├── created_at
└── updated_at
```

### Extend `artworks` table
```
+ badge_style (enum: "postmark" | "postmark_weight" | null)
  — null means inherit from store_settings.default_badge_style
+ content_level (enum: "minimal" | "curatorial" | "editorial" | null)
  — null means inherit from store_settings.default_content_level
+ curatorial_statement (text, nullable)
+ editorial_body (text, nullable — rich text / markdown)
+ provenance (text, nullable)
+ concept_tags (text[], default [])
+ sale_mode (enum: "auction" | "fixed_price" | "not_for_sale", default "not_for_sale")
  — migration: map existing auction_mode values → sale_mode, then drop auction_mode column
```

### Extend `artists` table
```
+ about_statement (text, nullable — longer artist bio for the About page)
+ cv_text (text, nullable)
+ portrait_url (string, nullable)
+ nationality_display (string, nullable — human-readable, e.g. "British-Jamaican")
```

## Admin Route: `/admin`

Single React route. The three-pane layout is one component tree — no sub-routes needed. Tree selection is URL-driven via query params for shareability:

```
/admin                          → Store Settings (default)
/admin?node=about               → About / Bio
/admin?node=works               → Works list
/admin?node=works&id=123        → Artwork editor
/admin?node=payments            → Payments / Stripe
/admin?node=theme               → Theme & Style
```

### Auth gate
Admin route requires `role: "admin"` or `role: "artist"` on the authenticated user. Existing magic-link auth + HMAC cookie handles this. No new auth work needed.

## Editor Views (per tree node)

### Store Settings
- Store name (text input)
- Tagline (text input)
- Logo upload (image drop zone)
- Social links (repeatable key-value: platform → URL)

### Theme & Style (consolidated — single location for all appearance)
- Accent color (hex input + visual swatch + hue slider + preset palette)
  - Preview updates in real-time on the right panel
  - Accent color applies to: links, buttons, active states, postmark border on hover
- Light/dark store theme toggle (public site only — admin stays light)
- Typography weight preference (regular / medium / bold feel)
- Default badge style (toggle: Postmark | Postmark + Weight)
- Default content level (toggle: Minimal | Curatorial | Editorial)

### About / Bio
- Artist name (text — synced with `artists.name`)
- Portrait (image upload)
- Nationality (text)
- Short bio (textarea — used in artwork cards)
- Full statement (rich textarea — the About page)
- CV (textarea)

### Artwork Editor
- Title (text input — large, prominent)
- Artist name (text — pre-filled, editable for collaboration pieces)
- Images (multi-image upload with drag-to-reorder, pixel zoom preview. Stored via existing Rails Active Storage → same infra as current artwork image uploads)
- Price (monospaced input, Stripe-formatted: `$X,XXX.00`)
- Year (text input)
- Medium (text input)
- Dimensions (text input)
- Sale mode (toggle group: Auction | Fixed Price | Not for Sale)
  - Auction sub-fields: duration, start time, reserve price, anti-snipe
  - Fixed Price: just the price
- Content level (toggle: Minimal | Curatorial | Editorial — or inherit)
- Badge style (toggle: Postmark | Postmark + Weight — or inherit)
- Curatorial statement (textarea — shown at Curatorial+ level)
- Editorial body (Markdown textarea with preview — shown at Editorial level. No WYSIWYG deps, just `textarea` + rendered preview in the right panel)
- Provenance (textarea — shown at Editorial level)
- Concept tags (tag input)
- Status controls: Save Draft | Publish | Go Live (starts auction) | Mark Sold

### Payments
- Stripe Connect status indicator (not connected / pending / active)
- "Connect Bank Account" button → Stripe Connect onboarding flow (existing `POST /api/stripe/onboard`)
- Once connected: payout history table (from existing `payments` table)
- Balance display (monospaced, Stripe-style)
- Currency setting

### Theme & Style
(See consolidated Theme & Style section above under Store Settings)

## Live Preview Panel

Right panel (320px) renders a miniature version of the public-facing component using the same React components as the public site, fed with current editor state.

**Preview modes** (tab bar at top of preview):
- **Card**: How the artwork appears in the gallery grid
- **Page**: How the artwork detail page looks (scrollable)
- **Mobile**: Card view at mobile breakpoint (280px width)

**Update mechanism**: React state. Editor inputs update a shared state object → preview re-renders. No API calls, no debounce needed. Instant.

**Accent color**: Applied via CSS custom property `--color-accent` on the preview container. Changes propagate immediately.

## Pixel Zoom

When viewing/uploading images in the admin, clicking an image enters pixel zoom mode:

- Cursor becomes crosshair
- Mouse position maps to a zoomed viewport (2x–8x, scroll to adjust)
- Shows actual pixel data — no interpolation (CSS `image-rendering: pixelated` at high zoom, `auto` at low zoom)
- Useful for artists to verify print-quality uploads
- Same zoom component reused on the public artwork detail page
- Escape or click outside to exit

Implementation: Single `<PixelZoom>` component wrapping an `<img>`. CSS transforms for positioning, `image-rendering` for quality. No canvas needed.

## Postmark Badge (Configurable)

Two styles, selectable per-artwork or as store default:

### Postmark (style B)
```
┌─────────────────┐
│ LIVE · 04:23:11 │  ← monospace, thin border, on artwork image
└─────────────────┘
```
- 9px monospace, `letter-spacing: 0.08em`
- 1.5px border, `rgba(255,255,255,0.6)` on dark images
- Positioned: bottom-right of artwork image, 10px inset
- Countdown timer updates every second (WebSocket-driven for auctions)
- For fixed-price: shows `AVAILABLE` instead of timer

### Postmark + Weight (style D)
Same postmark on image, plus additional data below the card:
```
Untitled (Figures of Speech)
Virgil Abloh, 2019
$4,200                          ← monospace, bold
3 bids · ends 2h 14m           ← monospace, secondary color
```

### States
| Status | Postmark text | Card meta |
|--------|--------------|-----------|
| Upcoming | `UPCOMING · APR 12` | Date + time |
| Live (auction) | `LIVE · 04:23:11` | Bid count + time remaining |
| Live (fixed) | `AVAILABLE` | Price only |
| Sold | `SOLD` (gray) | Final price + buyer count |
| Not for sale | No postmark | — |

## Money Display

Following Stripe/Shopify psychology:

- **Font**: Monospaced (`SF Mono` / `ui-monospace`), bold (600-700)
- **Size**: Larger than surrounding text (18px in editor, 14px in cards)
- **Letter-spacing**: Tight (`-0.02em`) — confidence, not looseness
- **Format**: `$X,XXX.00` — always show cents, always show currency symbol
- **Color**: Full black (`#1a1a1a`) — money is not secondary information
- **Alignment**: Right-aligned in tables/lists, left-aligned in editor fields
- **Stripe Connect badge**: Shows connection status subtly below price field

## Accessibility (WCAG AA+)

- All interactive elements: minimum 44x44px touch target
- Focus-visible rings on every focusable element (2px solid, 2px offset)
- Full keyboard navigation: Tab through fields, ↑↓ through tree, Enter to select
- ARIA roles: `tree`, `treeitem`, `radiogroup`, `radio`, `main`, `navigation`
- Color contrast: All text meets 4.5:1 ratio minimum (light theme makes this straightforward)
- Screen reader announcements for: auto-save confirmation, publish success, Stripe connection status
- Reduced motion: All animations respect `prefers-reduced-motion`
- Error states: Red border + icon + text description (never color-only)
- Form validation: Inline, immediate, with clear fix instructions

## Internationalization (i18n)

- All admin UI strings extracted to locale files (`en.json` default)
- Content fields (title, statement, etc.) are artist-authored — no translation needed
- Number formatting: `Intl.NumberFormat` for prices (respects locale)
- Date formatting: `Intl.DateTimeFormat` for timestamps
- RTL-ready: Flexbox layout reverses naturally with `dir="rtl"`
- Currency: Configurable per store (USD default, stored in `store_settings`)

## Ghostbone Loading

Skeleton loading states for every panel:

- **Tree**: Gray pill shapes where text would be, subtle shimmer animation
- **Editor**: Input-shaped gray blocks, maintaining exact layout dimensions
- **Preview**: Card skeleton with image placeholder + text bones

Animation: Single `@keyframes shimmer` (already exists in codebase at `tokens/animations.css`). `background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%)` with `background-size: 200%`. Respects `prefers-reduced-motion`.

## API Endpoints (New)

All under existing Rails API, protected by auth:

```
GET    /api/admin/store          → store_settings + artist info
PATCH  /api/admin/store          → update store_settings
GET    /api/admin/artworks       → all artworks with full fields
GET    /api/admin/artworks/:id   → single artwork with all content levels
PATCH  /api/admin/artworks/:id   → update artwork (auto-save target)
POST   /api/admin/artworks       → create new artwork
DELETE /api/admin/artworks/:id   → soft-delete artwork
POST   /api/admin/artworks/:id/images → upload images (existing, reuse)
PATCH  /api/admin/artworks/:id/images/reorder → reorder images
GET    /api/admin/payments       → payment history + Stripe status
PATCH  /api/admin/theme          → update theme settings
```

**Auto-save**: PATCH requests are debounced client-side (500ms after last keystroke). Server responds with `{ saved_at: timestamp }`. No explicit "Save" button — everything auto-saves. "Publish" is a separate action that changes `status: draft → listed`.

## Component Tree (React)

```
AdminLayout
├── AdminTopBar (breadcrumb, save status, publish button)
├── ContentTree (left panel)
│   ├── TreeSection ("Site", "Works", "Commerce", "Style")
│   └── TreeItem (recursive, keyboard-navigable)
├── EditorPanel (center, swaps based on selected node)
│   ├── StoreSettingsEditor
│   ├── AboutEditor
│   ├── ArtworkEditor
│   │   ├── ImageUploadZone (drag-drop, reorder)
│   │   ├── PixelZoom (modal overlay on image click)
│   │   ├── PriceInput (monospaced, formatted)
│   │   ├── ToggleGroup (sale mode, content level, badge style)
│   │   └── RichTextArea (curatorial/editorial)
│   ├── PaymentsEditor (Stripe Connect flow)
│   └── ThemeEditor (accent color picker)
└── PreviewPanel (right panel)
    ├── PreviewTabs (Card | Page | Mobile)
    └── PreviewRenderer (reuses public ArtworkCard/ArtworkDetail)
```

## Navigation Changes

Current navigation: `AUCTION | Gallery | Artists`

New navigation: `NAME | Gallery | About`

- "AUCTION" → store name from `store_settings.store_name`
- "Artists" → removed (single-artist instance)
- "About" → artist bio/statement page
- Admin link: visible only to authenticated admin/artist users (small gear icon or `/admin` URL)

## Stripe Connect Flow

Existing onboarding is wired (`POST /api/stripe/onboard` → Stripe hosted onboarding). The admin Payments panel wraps this:

1. **Not connected**: Large "Connect your bank account" button → redirects to Stripe
2. **Pending**: "Stripe is verifying your account" status with estimated timeline
3. **Active**: Green checkmark, payout history table, next payout date
4. **Balance**: Monospaced display of available / pending / total

No new Stripe integration needed — just a proper UI for the existing API.

## What Ships

After implementation, an artist receives a deployment link and can:

1. Log in via magic link (existing)
2. Land on `/admin` — Store Settings node selected
3. Set their store name, upload logo, pick accent color
4. Navigate to Works → create artworks with images, prices, descriptions
5. Choose auction or fixed-price per piece
6. See live preview of exactly how it looks
7. Navigate to Payments → connect Stripe bank account
8. Hit "Publish" → artwork goes live on the public site
9. Buyers visit the public URL, see the gallery, bid or buy
10. Money flows through Stripe Connect to the artist's bank

End-to-end. No code. No technical knowledge. Drunk-proof.
