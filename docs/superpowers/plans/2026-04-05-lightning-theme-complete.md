# Lightning Theme — Complete Platform Redesign

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the half-finished dark-theme auction platform into a complete, polished, mobile-first application with a "Lightning" design system (iA Writer clarity + Virgil Abloh industrial + silent luxury monochrome + reflex electric green #00FF47).

**Architecture:** CSS-custom-property-driven theme system. All 33 CSS module files consume tokens from `base.css`. We replace the dark achromatic defaults with a light monochrome system, flatten all border-radius to 0, swap accent to #00FF47, and add Abloh-inspired typographic treatments. Components get surgical CSS updates — no React logic changes needed for theming. New Storybook stories document the design system. Playwright + Cypress tests verify visual regressions.

**Tech Stack:** React 19 + Vite 8 + CSS Modules + CSS Custom Properties + Storybook 10 + Playwright + Cypress

---

```mermaid
mindmap
  root((Lightning Theme))
    Tokens & Theme
      base.css rewrite
      Lightning color palette
      Typography scale
      Spacing & grid
      0px border-radius
    Components
      Navigation
      ArtworkCard
      GalleryGrid
      AuctionRooms
      Primitives
    Views
      Gallery home
      ArtworkDetail
      ArtistPage
      Dashboard suite
      Admin suite
    Design System
      Storybook config
      Token stories
      Component stories
      Interactive demos
    Testing
      Playwright E2E
      Cypress components
      Visual regression
```

---

## Task 1: Lightning Token Foundation

**Files:**
- Modify: `packages/ui/src/tokens/base.css`
- Modify: `packages/ui/src/index.css`
- Modify: `packages/ui/src/App.css` (if exists)

- [ ] **Step 1: Rewrite base.css with Lightning tokens**

Replace the entire `:root` block in `packages/ui/src/tokens/base.css`:

```css
:root {
  /* === Lightning — Silent Luxury + Reflex Green === */
  --color-bg: #FFFFFF;
  --color-surface: #F7F7F7;
  --color-surface-elevated: #FFFFFF;
  --color-text: #1A1A1A;
  --color-text-secondary: #8C8C8C;
  --color-text-tertiary: #B3B3B3;
  --color-border: #E8E8E8;
  --color-border-strong: #D0D0D0;
  --color-accent: #00FF47;
  --color-accent-hover: #00E03F;
  --color-accent-subtle: rgba(0, 255, 71, 0.08);
  --color-accent-text: #1A1A1A;
  --color-bid-highlight: #00FF47;
  --color-error: #DC2626;
  --color-success: #00FF47;
  --color-live: #00FF47;
  --color-skeleton: #F0F0F0;
  --color-skeleton-shimmer: #E8E8E8;
  --color-overlay: rgba(0, 0, 0, 0.5);

  /* === Typography — iA Writer clarity === */
  --font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif;
  --font-family-heading: var(--font-family);
  --font-family-mono: "SF Mono", SFMono-Regular, ui-monospace, Menlo, monospace;
  --heading-scale: 1;

  --text-xs: 0.6875rem;   /* 11px */
  --text-sm: 0.8125rem;   /* 13px */
  --text-base: 1rem;      /* 16px */
  --text-md: 1.25rem;     /* 20px */
  --text-lg: 1.5rem;      /* 24px */
  --text-xl: 2rem;        /* 32px */
  --text-2xl: 2.5rem;     /* 40px */
  --text-3xl: 3.5rem;     /* 56px */
  --text-hero: 5rem;      /* 80px */

  --line-height-body: 1.6;
  --line-height-heading: 1.1;
  --line-height-caption: 1.4;
  --letter-spacing-heading: -0.04em;
  --letter-spacing-body: 0;
  --letter-spacing-label: 0.12em;
  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-bold: 700;
  --font-weight-black: 900;

  /* === Spacing === */
  --space-unit: 0.5rem;
  --space-xs: 0.25rem;    /* 4px */
  --space-sm: 0.5rem;     /* 8px */
  --space-md: 1rem;       /* 16px */
  --space-lg: 1.5rem;     /* 24px */
  --space-xl: 2rem;       /* 32px */
  --space-2xl: 3rem;      /* 48px */
  --space-3xl: 4rem;      /* 64px */
  --space-4xl: 6rem;      /* 96px */

  /* === Touch / Interactive === */
  --touch-target-min: 44px;
  --focus-ring: 0 0 0 2px var(--color-accent);
  --color-focus-ring: rgba(0, 255, 71, 0.3);

  /* === Breakpoints === */
  --bp-sm: 640px;
  --bp-md: 768px;
  --bp-lg: 1024px;
  --bp-xl: 1280px;

  /* === Animation === */
  --duration-instant: 0ms;
  --duration-fast: 120ms;
  --duration-base: 240ms;
  --duration-slow: 400ms;
  --duration-image-reveal: 300ms;
  --duration-theme-switch: 150ms;
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);

  /* === Layout === */
  --grid-card-min-width: 300px;
  --prose-max-width: 65ch;
  --palette-swatch-size: 24px;
  --container-max: 1200px;
  --container-padding: var(--space-md);
  --grid-gap: 1px;

  /* === Elevation — flat, no shadows === */
  --shadow-sm: none;
  --shadow-md: none;
  --shadow-lg: none;

  /* === Border — FLAT, no radius (Abloh industrial) === */
  --radius-sm: 0px;
  --radius-md: 0px;
  --radius-lg: 0px;
  --border-width: 1px;
}

/* === Dark mode variant === */
[data-theme="dark"] {
  --color-bg: #0A0A0A;
  --color-surface: #141414;
  --color-surface-elevated: #1A1A1A;
  --color-text: #F0F0F0;
  --color-text-secondary: #8C8C8C;
  --color-text-tertiary: #555555;
  --color-border: #2A2A2A;
  --color-border-strong: #404040;
  --color-accent: #00FF47;
  --color-accent-hover: #33FF6E;
  --color-accent-subtle: rgba(0, 255, 71, 0.06);
  --color-skeleton: #1A1A1A;
  --color-skeleton-shimmer: #2A2A2A;
  --color-overlay: rgba(0, 0, 0, 0.7);
  --shadow-sm: none;
  --shadow-md: none;
  --shadow-lg: none;
}

/* === Reduced motion === */
@media (prefers-reduced-motion: reduce) {
  :root {
    --duration-fast: 0ms;
    --duration-base: 0ms;
    --duration-slow: 0ms;
    --duration-image-reveal: 0ms;
    --duration-theme-switch: 0ms;
  }
}
```

- [ ] **Step 2: Rewrite index.css for Lightning**

Replace entire `packages/ui/src/index.css`:

```css
:root {
  font: 16px/1.6 -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", sans-serif;
  letter-spacing: 0;
  color-scheme: light;
  color: var(--color-text);
  background: var(--color-bg);
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;

  @media (min-width: 1024px) {
    font-size: 17px;
  }
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

body {
  margin: 0;
}

#root {
  width: 100%;
  max-width: var(--container-max);
  margin: 0 auto;
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  border-inline: var(--border-width) solid var(--color-border);
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-family-heading);
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
  letter-spacing: var(--letter-spacing-heading);
  line-height: var(--line-height-heading);
  margin: 0;
}

h1 {
  font-size: clamp(var(--text-2xl), 6vw, var(--text-hero));
  font-weight: var(--font-weight-black);
  text-transform: uppercase;
}

h2 {
  font-size: var(--text-xl);
}

h3 {
  font-size: var(--text-md);
}

p {
  margin: 0;
}

a {
  color: var(--color-text);
  text-decoration: none;
}

code, .mono {
  font-family: var(--font-family-mono);
}

img {
  max-width: 100%;
  display: block;
}

/* === Utility: Abloh-style label === */
.label-industrial {
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  font-weight: var(--font-weight-medium);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-label);
  color: var(--color-text-secondary);
}
```

- [ ] **Step 3: Verify dev server boots with new tokens**

Run: `cd packages/ui && npm run dev`
Expected: Vite dev server starts at localhost:5176, page loads with white background and flat styling.

- [ ] **Step 4: Commit**

```bash
git add packages/ui/src/tokens/base.css packages/ui/src/index.css
git commit -m "feat: Lightning theme token foundation — flat industrial monochrome + reflex green"
```

---

## Task 2: Navigation Redesign

**Files:**
- Modify: `packages/ui/src/components/Navigation.module.css`
- Modify: `packages/ui/src/components/Navigation.tsx`

- [ ] **Step 1: Rewrite Navigation.module.css**

```css
/* Lightning Navigation — flat industrial bar */
.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-md) var(--space-md);
  border-bottom: var(--border-width) solid var(--color-border);
  background: var(--color-bg);
  position: sticky;
  top: 0;
  z-index: 100;
}

.logo {
  font-family: var(--font-family-mono);
  font-size: var(--text-sm);
  font-weight: var(--font-weight-bold);
  letter-spacing: var(--letter-spacing-label);
  color: var(--color-text);
  text-decoration: none;
  text-transform: uppercase;
  white-space: nowrap;
}

.links {
  display: flex;
  align-items: center;
  gap: 0;
  list-style: none;
  margin: 0;
  padding: 0;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}

.links::-webkit-scrollbar {
  display: none;
}

.link {
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-secondary);
  text-decoration: none;
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-label);
  min-height: var(--touch-target-min);
  display: inline-flex;
  align-items: center;
  padding: var(--space-xs) var(--space-md);
  white-space: nowrap;
  transition: color var(--duration-fast) var(--ease-out);
  border-left: var(--border-width) solid var(--color-border);
}

.link:hover {
  color: var(--color-text);
}

.linkActive {
  color: var(--color-accent);
  font-weight: var(--font-weight-bold);
}

@media (min-width: 640px) {
  .nav {
    padding: var(--space-md) var(--space-lg);
  }
}
```

- [ ] **Step 2: Update Navigation.tsx — monospace logo**

Change the logo text from `MLSC AUCTIONS` to keep the same text but the styling handles the rest. No TSX changes needed unless we want to add a `"c/o"` prefix — skip for now.

- [ ] **Step 3: Visual check in browser**

Verify: Sticky flat white bar, mono logo top-left, mono links right-aligned with vertical dividers, active link in #00FF47, no rounded corners.

- [ ] **Step 4: Commit**

```bash
git add packages/ui/src/components/Navigation.module.css
git commit -m "feat: Navigation — flat industrial bar with mono typography"
```

---

## Task 3: ArtworkCard Redesign

**Files:**
- Modify: `packages/ui/src/components/ArtworkCard.module.css`
- Modify: `packages/ui/src/components/ArtworkCard.tsx`

- [ ] **Step 1: Rewrite ArtworkCard.module.css**

```css
/* Lightning ArtworkCard — flat, monochrome, industrial */
.card {
  border: var(--border-width) solid var(--color-border);
  overflow: hidden;
  cursor: pointer;
  background: var(--color-bg);
  transition: border-color var(--duration-fast) var(--ease-out);
}

.card:hover {
  border-color: var(--color-text);
}

.card:focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
}

.imageContainer {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: var(--color-skeleton);
}

.imagePlaceholder {
  position: absolute;
  inset: 0;
}

.image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity var(--duration-image-reveal) var(--ease-out);
}

.imageVisible {
  opacity: 1;
}

/* No hover zoom — silent luxury, let the art breathe */

/* === "LIVE" badge — Abloh quotation marks === */
@keyframes livePulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

.badgeLive {
  position: absolute;
  top: var(--space-sm);
  left: var(--space-sm);
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  font-weight: var(--font-weight-bold);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-label);
  color: var(--color-accent);
  background: var(--color-bg);
  padding: 2px var(--space-sm);
  border: var(--border-width) solid var(--color-accent);
}

.liveDot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-accent);
  flex-shrink: 0;
  animation: livePulse 1.5s ease-in-out infinite;
}

@media (prefers-reduced-motion: reduce) {
  .liveDot { animation: none; }
}

/* === "UPCOMING" badge === */
.badgeUpcoming {
  position: absolute;
  top: var(--space-sm);
  right: var(--space-sm);
  padding: 2px var(--space-sm);
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  font-weight: var(--font-weight-bold);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-label);
  color: var(--color-text);
  border: var(--border-width) solid var(--color-border-strong);
  background: var(--color-bg);
}

/* === Sold overlay === */
.soldOverlay {
  position: absolute;
  inset: 0;
  background: rgba(255, 255, 255, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
}

.soldText {
  font-family: var(--font-family-mono);
  font-size: var(--text-sm);
  font-weight: var(--font-weight-bold);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-label);
  color: var(--color-text-secondary);
}

/* === Card info === */
.info {
  padding: var(--space-md);
  min-height: var(--card-text-height, var(--space-xl));
  min-width: 0;
  border-top: var(--border-width) solid var(--color-border);
}

.title {
  font-family: var(--font-family);
  font-size: var(--text-base);
  font-weight: var(--font-weight-medium);
  color: var(--color-text);
  margin: 0 0 2px;
  line-height: var(--line-height-heading);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.artist {
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-label);
  margin: 0 0 var(--space-sm);
}

.price {
  font-family: var(--font-family-mono);
  font-size: var(--text-md);
  font-weight: var(--font-weight-bold);
  color: var(--color-accent);
  margin: 0;
  font-variant-numeric: tabular-nums;
}

/* Skeleton shapes */
.titleSkeleton {
  height: 1rem;
  width: 70%;
  margin-bottom: var(--space-xs);
}

.artistSkeleton {
  height: 0.6875rem;
  width: 40%;
}
```

- [ ] **Step 2: Update ArtworkCard.tsx — Abloh "LIVE" quotation marks**

Change the Live badge text from `Live` to `"LIVE"` (with quotation marks, Abloh-style):

In `ArtworkCard.tsx`, update the badge JSX:
```tsx
{artwork.status === 'active' && (
  <span className={styles.badgeLive} data-testid="status-badge">
    <span className={styles.liveDot} aria-hidden="true" />
    <span>{'"'}LIVE{'"'}</span>
  </span>
)}
```

- [ ] **Step 3: Visual check**

Verify: Flat white cards with 1px borders, no rounded corners, mono artist name with wide tracking, green price, green-bordered "LIVE" badge with quotation marks, white sold overlay.

- [ ] **Step 4: Commit**

```bash
git add packages/ui/src/components/ArtworkCard.module.css packages/ui/src/components/ArtworkCard.tsx
git commit -m "feat: ArtworkCard — flat industrial with Abloh badges"
```

---

## Task 4: Gallery Grid & View Redesign

**Files:**
- Modify: `packages/ui/src/components/GalleryGrid.module.css`
- Modify: `packages/ui/src/views/Gallery.module.css`
- Modify: `packages/ui/src/views/Gallery.tsx`

- [ ] **Step 1: Rewrite GalleryGrid.module.css — tight CSS Grid**

```css
/* Lightning Grid — 1px gap, edge-to-edge mobile */
.grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--grid-gap);
  border-top: var(--border-width) solid var(--color-border);
}

@media (min-width: 640px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
```

- [ ] **Step 2: Rewrite Gallery.module.css**

```css
.container {
  width: 100%;
}

.header {
  padding: var(--space-2xl) var(--space-md) var(--space-lg);
  border-bottom: var(--border-width) solid var(--color-border);
}

.title {
  font-family: var(--font-family);
  font-size: clamp(var(--text-2xl), 8vw, var(--text-hero));
  font-weight: var(--font-weight-black);
  color: var(--color-text);
  margin: 0;
  line-height: 0.95;
  letter-spacing: -0.05em;
  text-transform: uppercase;
}

.subtitle {
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  margin: var(--space-sm) 0 0;
  letter-spacing: var(--letter-spacing-label);
  text-transform: uppercase;
}

@media (min-width: 640px) {
  .header {
    padding: var(--space-3xl) var(--space-lg) var(--space-xl);
  }
}
```

- [ ] **Step 3: Update Gallery.tsx — c/o Abloh subtitle**

```tsx
<header className={styles.header}>
  <h1 className={styles.title}>MillerScottie</h1>
  <p className={styles.subtitle}>c/o MLSC Studio — Live Auctions & Collected Works</p>
</header>
```

- [ ] **Step 4: Visual check**

Verify: Giant uppercase artist name, mono subtitle with c/o prefix, 1px-gap grid (cards touch edges on mobile), 2-col at 640px, 3-col at 1024px.

- [ ] **Step 5: Commit**

```bash
git add packages/ui/src/components/GalleryGrid.module.css packages/ui/src/views/Gallery.module.css packages/ui/src/views/Gallery.tsx
git commit -m "feat: Gallery — tight grid layout with Abloh c/o typography"
```

---

## Task 5: Button & Input Primitives

**Files:**
- Modify: `packages/ui/src/primitives/Button.module.css`
- Modify: `packages/ui/src/primitives/Input.module.css`

- [ ] **Step 1: Rewrite Button.module.css**

```css
/* Lightning Button — flat, industrial */
.button {
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  font-weight: var(--font-weight-bold);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-label);
  padding: var(--space-sm) var(--space-lg);
  min-height: var(--touch-target-min);
  border: var(--border-width) solid transparent;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-xs);
  transition: all var(--duration-fast) var(--ease-out);
  white-space: nowrap;
}

.button:focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
}

.button:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

/* Primary — green fill */
.primary {
  background: var(--color-accent);
  color: var(--color-accent-text);
  border-color: var(--color-accent);
}

.primary:hover:not(:disabled) {
  background: var(--color-accent-hover);
  border-color: var(--color-accent-hover);
}

/* Secondary — outlined */
.secondary {
  background: transparent;
  color: var(--color-text);
  border-color: var(--color-border-strong);
}

.secondary:hover:not(:disabled) {
  border-color: var(--color-text);
}

/* Ghost — minimal */
.ghost {
  background: transparent;
  color: var(--color-text-secondary);
  border-color: transparent;
}

.ghost:hover:not(:disabled) {
  color: var(--color-text);
}

/* Danger — red outline */
.danger {
  background: transparent;
  color: var(--color-error);
  border-color: var(--color-error);
}

.danger:hover:not(:disabled) {
  background: var(--color-error);
  color: #FFFFFF;
}
```

- [ ] **Step 2: Rewrite Input.module.css**

```css
/* Lightning Input — flat industrial */
.wrapper {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.label {
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  font-weight: var(--font-weight-medium);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-label);
  color: var(--color-text-secondary);
}

.input {
  font-family: var(--font-family);
  font-size: var(--text-base);
  color: var(--color-text);
  background: var(--color-bg);
  border: var(--border-width) solid var(--color-border);
  padding: var(--space-sm) var(--space-md);
  min-height: var(--touch-target-min);
  transition: border-color var(--duration-fast) var(--ease-out);
  width: 100%;
}

.input::placeholder {
  color: var(--color-text-tertiary);
}

.input:focus {
  outline: none;
  border-color: var(--color-accent);
}

.input:hover:not(:focus) {
  border-color: var(--color-border-strong);
}

.error {
  border-color: var(--color-error);
}

.errorMessage {
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  color: var(--color-error);
  letter-spacing: 0.02em;
}
```

- [ ] **Step 3: Commit**

```bash
git add packages/ui/src/primitives/Button.module.css packages/ui/src/primitives/Input.module.css
git commit -m "feat: Button & Input primitives — flat industrial with mono labels"
```

---

## Task 6: ArtworkDetail View

**Files:**
- Modify: `packages/ui/src/views/ArtworkDetail.module.css`

- [ ] **Step 1: Rewrite ArtworkDetail.module.css**

```css
/* Lightning ArtworkDetail — flat two-column */
.container {
  width: 100%;
}

.layout {
  display: grid;
  grid-template-columns: 1fr;
}

@media (min-width: 768px) {
  .layout {
    grid-template-columns: 1fr 1fr;
  }
}

.imageSection {
  border-bottom: var(--border-width) solid var(--color-border);
}

@media (min-width: 768px) {
  .imageSection {
    border-bottom: none;
    border-right: var(--border-width) solid var(--color-border);
  }
}

.image {
  width: 100%;
  display: block;
}

.paletteSection {
  padding: var(--space-md);
  border-bottom: var(--border-width) solid var(--color-border);
}

.detailSection {
  padding: var(--space-lg) var(--space-md);
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.artistLink {
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-label);
  color: var(--color-text-secondary);
  text-decoration: none;
}

.artistLink:hover {
  color: var(--color-accent);
}

.title {
  font-size: var(--text-xl);
  font-weight: var(--font-weight-bold);
  letter-spacing: var(--letter-spacing-heading);
  color: var(--color-text);
}

.meta {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: var(--space-xs) var(--space-lg);
}

.metaLabel {
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-label);
  color: var(--color-text-secondary);
}

.metaValue {
  font-size: var(--text-sm);
  color: var(--color-text);
}

.description {
  font-size: var(--text-base);
  line-height: var(--line-height-body);
  color: var(--color-text-secondary);
  max-width: var(--prose-max-width);
}

/* Skeleton states */
.skeletonImage {
  aspect-ratio: 4 / 3;
  background: var(--color-skeleton);
}

.skeletonTitle {
  height: 2rem;
  width: 60%;
  background: var(--color-skeleton);
}

.skeletonText {
  height: 1rem;
  width: 80%;
  background: var(--color-skeleton);
}
```

- [ ] **Step 2: Commit**

```bash
git add packages/ui/src/views/ArtworkDetail.module.css
git commit -m "feat: ArtworkDetail — flat two-column grid layout"
```

---

## Task 7: Auction Room Components

**Files:**
- Modify: `packages/ui/src/components/AuctionRoom.module.css`
- Modify: `packages/ui/src/components/TimedAuctionRoom.module.css` (if exists, otherwise AuctionRoom.module.css covers it)
- Modify: `packages/ui/src/components/DropRoom.module.css`
- Modify: `packages/ui/src/components/OpenBiddingRoom.module.css`
- Modify: `packages/ui/src/components/FixedPriceRoom.module.css`

- [ ] **Step 1: Rewrite AuctionRoom.module.css**

```css
/* Lightning AuctionRoom — flat bidding interface */
.room {
  padding: var(--space-lg) var(--space-md);
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.currentPrice {
  font-family: var(--font-family-mono);
  font-size: var(--text-2xl);
  font-weight: var(--font-weight-black);
  color: var(--color-text);
  font-variant-numeric: tabular-nums;
}

.liveIndicator {
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  font-weight: var(--font-weight-bold);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-label);
  color: var(--color-accent);
  display: flex;
  align-items: center;
  gap: 4px;
}

.timer {
  font-family: var(--font-family-mono);
  font-size: var(--text-lg);
  font-weight: var(--font-weight-bold);
  font-variant-numeric: tabular-nums;
  color: var(--color-text);
  padding: var(--space-md);
  border: var(--border-width) solid var(--color-border);
  text-align: center;
}

.timerUrgent {
  border-color: var(--color-error);
  color: var(--color-error);
}

.bidForm {
  display: flex;
  gap: var(--grid-gap);
}

.bidForm input {
  flex: 1;
}

.antiSnipe {
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-label);
  color: var(--color-accent);
  padding: var(--space-sm) var(--space-md);
  border: var(--border-width) solid var(--color-accent);
  text-align: center;
}

.bidHistory {
  border-top: var(--border-width) solid var(--color-border);
}

.bidHistoryTitle {
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-label);
  color: var(--color-text-secondary);
  padding: var(--space-sm) 0;
}

.bidEntry {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-sm) 0;
  border-bottom: var(--border-width) solid var(--color-border);
  font-family: var(--font-family-mono);
  font-size: var(--text-sm);
}

.bidAmount {
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
  font-variant-numeric: tabular-nums;
}

.bidder {
  color: var(--color-text-secondary);
}

.bidTime {
  color: var(--color-text-tertiary);
  font-size: var(--text-xs);
}
```

- [ ] **Step 2: Rewrite DropRoom.module.css**

```css
/* Lightning DropRoom — queue-based auction */
.room {
  padding: var(--space-lg) var(--space-md);
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.waitingRoom {
  text-align: center;
  padding: var(--space-3xl) var(--space-md);
  border: var(--border-width) solid var(--color-border);
}

.countdown {
  font-family: var(--font-family-mono);
  font-size: var(--text-3xl);
  font-weight: var(--font-weight-black);
  font-variant-numeric: tabular-nums;
  color: var(--color-text);
  margin: var(--space-lg) 0;
}

.queueLabel {
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-label);
  color: var(--color-text-secondary);
}

.queuePosition {
  font-family: var(--font-family-mono);
  font-size: var(--text-xl);
  font-weight: var(--font-weight-bold);
  color: var(--color-accent);
}

.claimSection {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-xl) var(--space-md);
  border: var(--border-width) solid var(--color-accent);
}

.price {
  font-family: var(--font-family-mono);
  font-size: var(--text-2xl);
  font-weight: var(--font-weight-black);
  color: var(--color-text);
  font-variant-numeric: tabular-nums;
}
```

- [ ] **Step 3: Rewrite FixedPriceRoom.module.css and OpenBiddingRoom.module.css**

FixedPriceRoom.module.css:
```css
.room {
  padding: var(--space-lg) var(--space-md);
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.priceDisplay {
  text-align: center;
  padding: var(--space-xl) var(--space-md);
  border: var(--border-width) solid var(--color-border);
}

.price {
  font-family: var(--font-family-mono);
  font-size: var(--text-2xl);
  font-weight: var(--font-weight-black);
  color: var(--color-text);
  font-variant-numeric: tabular-nums;
}

.priceLabel {
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-label);
  color: var(--color-text-secondary);
  margin-top: var(--space-xs);
}

.buySection {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}
```

OpenBiddingRoom.module.css:
```css
.room {
  padding: var(--space-lg) var(--space-md);
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.artistControls {
  padding: var(--space-md);
  border: var(--border-width) solid var(--color-accent);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
}

.controlLabel {
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-label);
  color: var(--color-text-secondary);
}

.noBids {
  font-family: var(--font-family-mono);
  font-size: var(--text-sm);
  color: var(--color-text-tertiary);
  text-align: center;
  padding: var(--space-2xl) var(--space-md);
  border: var(--border-width) solid var(--color-border);
}
```

- [ ] **Step 4: Commit**

```bash
git add packages/ui/src/components/AuctionRoom.module.css packages/ui/src/components/DropRoom.module.css packages/ui/src/components/FixedPriceRoom.module.css packages/ui/src/components/OpenBiddingRoom.module.css
git commit -m "feat: Auction rooms — flat industrial bidding interfaces"
```

---

## Task 8: Dashboard & Admin Layouts

**Files:**
- Modify: `packages/ui/src/components/DashboardLayout.module.css`
- Modify: `packages/ui/src/components/AdminLayout.module.css`
- Modify: `packages/ui/src/views/DashboardOverview.module.css`
- Modify: `packages/ui/src/views/ArtworkManagement.module.css`
- Modify: `packages/ui/src/views/ArtworkCreateForm.module.css`
- Modify: `packages/ui/src/views/ArtworkEditForm.module.css`
- Modify: `packages/ui/src/views/ProfileEditor.module.css`
- Modify: `packages/ui/src/views/admin/AdminOverview.module.css`
- Modify: `packages/ui/src/views/admin/AdminArtists.module.css`
- Modify: `packages/ui/src/views/admin/AdminArtworks.module.css`
- Modify: `packages/ui/src/views/admin/AdminAuctions.module.css`
- Modify: `packages/ui/src/views/admin/AdminUsers.module.css`
- Modify: `packages/ui/src/views/admin/AdminThemeSettings.module.css`

- [ ] **Step 1: Rewrite DashboardLayout.module.css**

```css
.layout {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.sidebar {
  border-bottom: var(--border-width) solid var(--color-border);
  padding: var(--space-sm) var(--space-md);
  display: flex;
  gap: 0;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}

.sidebar::-webkit-scrollbar { display: none; }

.sidebarLink {
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  font-weight: var(--font-weight-medium);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-label);
  color: var(--color-text-secondary);
  text-decoration: none;
  padding: var(--space-sm) var(--space-md);
  white-space: nowrap;
  min-height: var(--touch-target-min);
  display: inline-flex;
  align-items: center;
  transition: color var(--duration-fast) var(--ease-out);
  border-right: var(--border-width) solid var(--color-border);
}

.sidebarLink:first-child {
  border-left: var(--border-width) solid var(--color-border);
}

.sidebarLink:hover { color: var(--color-text); }
.sidebarLinkActive { color: var(--color-accent); font-weight: var(--font-weight-bold); }

.content {
  flex: 1;
  padding: var(--space-lg) var(--space-md);
}

@media (min-width: 768px) {
  .layout { flex-direction: row; }
  .sidebar {
    flex-direction: column;
    border-bottom: none;
    border-right: var(--border-width) solid var(--color-border);
    width: 200px;
    min-width: 200px;
    padding: var(--space-md) 0;
    overflow-x: visible;
  }
  .sidebarLink {
    border-right: none;
    border-bottom: var(--border-width) solid var(--color-border);
    padding: var(--space-sm) var(--space-md);
  }
  .sidebarLink:first-child { border-left: none; }
  .content { padding: var(--space-lg); }
}
```

- [ ] **Step 2: Copy same pattern for AdminLayout.module.css** (identical to DashboardLayout)

- [ ] **Step 3: Rewrite DashboardOverview.module.css**

```css
.container {
  display: flex;
  flex-direction: column;
  gap: var(--space-xl);
}

.pageTitle {
  font-family: var(--font-family);
  font-size: var(--text-xl);
  font-weight: var(--font-weight-bold);
  letter-spacing: var(--letter-spacing-heading);
}

.stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--grid-gap);
}

@media (min-width: 768px) {
  .stats { grid-template-columns: repeat(4, 1fr); }
}

.statCard {
  padding: var(--space-md);
  border: var(--border-width) solid var(--color-border);
}

.statLabel {
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-label);
  color: var(--color-text-secondary);
  margin-bottom: var(--space-xs);
}

.statValue {
  font-family: var(--font-family-mono);
  font-size: var(--text-xl);
  font-weight: var(--font-weight-black);
  color: var(--color-text);
  font-variant-numeric: tabular-nums;
}

.recentSales {
  border: var(--border-width) solid var(--color-border);
}

.sectionTitle {
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-label);
  color: var(--color-text-secondary);
  padding: var(--space-sm) var(--space-md);
  border-bottom: var(--border-width) solid var(--color-border);
}

.saleRow {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-sm) var(--space-md);
  border-bottom: var(--border-width) solid var(--color-border);
  font-size: var(--text-sm);
}

.saleRow:last-child { border-bottom: none; }

.saleTitle { color: var(--color-text); font-weight: var(--font-weight-medium); }
.salePrice {
  font-family: var(--font-family-mono);
  font-weight: var(--font-weight-bold);
  font-variant-numeric: tabular-nums;
}
```

- [ ] **Step 4: Rewrite remaining view CSS files** with the same flat industrial pattern. All admin table views follow one pattern:

Admin table pattern (apply to AdminArtists, AdminArtworks, AdminAuctions, AdminUsers):
```css
.container { display: flex; flex-direction: column; gap: var(--space-lg); }
.pageTitle { font-size: var(--text-xl); font-weight: var(--font-weight-bold); letter-spacing: var(--letter-spacing-heading); }
.filterBar {
  display: flex; gap: var(--space-sm); overflow-x: auto;
  padding-bottom: var(--space-xs);
  -webkit-overflow-scrolling: touch; scrollbar-width: none;
}
.filterBar::-webkit-scrollbar { display: none; }
.table { width: 100%; border-collapse: collapse; }
.table th {
  font-family: var(--font-family-mono); font-size: var(--text-xs);
  text-transform: uppercase; letter-spacing: var(--letter-spacing-label);
  color: var(--color-text-secondary); text-align: left;
  padding: var(--space-sm) var(--space-md);
  border-bottom: var(--border-width) solid var(--color-border);
  white-space: nowrap;
}
.table td {
  padding: var(--space-sm) var(--space-md);
  border-bottom: var(--border-width) solid var(--color-border);
  font-size: var(--text-sm); color: var(--color-text);
}
.badge {
  font-family: var(--font-family-mono); font-size: var(--text-xs);
  text-transform: uppercase; letter-spacing: var(--letter-spacing-label);
  padding: 2px var(--space-sm); border: var(--border-width) solid var(--color-border);
  display: inline-block;
}
.badgeActive { border-color: var(--color-accent); color: var(--color-accent); }
.badgeSold { border-color: var(--color-text-secondary); color: var(--color-text-secondary); }
```

- [ ] **Step 5: Rewrite form CSS (ArtworkCreateForm, ArtworkEditForm, ProfileEditor)**

Shared form pattern:
```css
.container { display: flex; flex-direction: column; gap: var(--space-xl); max-width: 640px; }
.pageTitle { font-size: var(--text-xl); font-weight: var(--font-weight-bold); letter-spacing: var(--letter-spacing-heading); }
.section { display: flex; flex-direction: column; gap: var(--space-md); }
.sectionLabel {
  font-family: var(--font-family-mono); font-size: var(--text-xs);
  text-transform: uppercase; letter-spacing: var(--letter-spacing-label);
  color: var(--color-text-secondary);
  padding-bottom: var(--space-sm);
  border-bottom: var(--border-width) solid var(--color-border);
}
.fieldGroup { display: flex; flex-direction: column; gap: var(--space-xs); }
.textarea {
  font-family: var(--font-family); font-size: var(--text-base);
  color: var(--color-text); background: var(--color-bg);
  border: var(--border-width) solid var(--color-border);
  padding: var(--space-sm) var(--space-md); min-height: 120px; resize: vertical;
}
.textarea:focus { outline: none; border-color: var(--color-accent); }
.charCount {
  font-family: var(--font-family-mono); font-size: var(--text-xs);
  color: var(--color-text-tertiary); text-align: right;
}
.actions {
  display: flex; gap: var(--space-sm);
  padding-top: var(--space-md);
  border-top: var(--border-width) solid var(--color-border);
}
```

- [ ] **Step 6: Commit**

```bash
git add packages/ui/src/components/DashboardLayout.module.css packages/ui/src/components/AdminLayout.module.css packages/ui/src/views/
git commit -m "feat: Dashboard & Admin — flat industrial layouts and tables"
```

---

## Task 9: Remaining Component CSS (ColorPalette, ConfirmDialog, etc.)

**Files:**
- Modify: `packages/ui/src/components/ColorPalette.module.css`
- Modify: `packages/ui/src/components/ConfirmDialog.module.css`
- Modify: `packages/ui/src/components/InventoryIndicator.module.css`
- Modify: `packages/ui/src/components/ErrorBoundary.tsx` (if it has inline styles)
- Modify: `packages/ui/src/views/ArtistPage.module.css`
- Modify: `packages/ui/src/views/AuctionRoomView.module.css`

- [ ] **Step 1: Rewrite ColorPalette.module.css**

```css
.palette {
  display: flex;
  flex-wrap: wrap;
  gap: var(--grid-gap);
}

.swatch {
  width: var(--palette-swatch-size);
  height: var(--palette-swatch-size);
  border: var(--border-width) solid var(--color-border);
  cursor: pointer;
  transition: transform var(--duration-fast) var(--ease-out);
}

.swatch:hover {
  transform: scale(1.2);
  z-index: 1;
}

.swatchSelected {
  border-color: var(--color-text);
  box-shadow: var(--focus-ring);
}

.hexLabel {
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
```

- [ ] **Step 2: Rewrite ConfirmDialog.module.css**

```css
.overlay {
  position: fixed;
  inset: 0;
  background: var(--color-overlay);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  padding: var(--space-md);
}

.dialog {
  background: var(--color-bg);
  border: var(--border-width) solid var(--color-border);
  padding: var(--space-lg);
  max-width: 400px;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.title {
  font-family: var(--font-family);
  font-size: var(--text-md);
  font-weight: var(--font-weight-bold);
  color: var(--color-text);
}

.message {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: var(--line-height-body);
}

.actions {
  display: flex;
  gap: var(--space-sm);
  justify-content: flex-end;
}
```

- [ ] **Step 3: Rewrite ArtistPage.module.css**

```css
.container { width: 100%; }

.header {
  padding: var(--space-2xl) var(--space-md) var(--space-lg);
  border-bottom: var(--border-width) solid var(--color-border);
}

.breadcrumb {
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-label);
  color: var(--color-text-secondary);
  margin-bottom: var(--space-md);
}

.breadcrumb a { color: var(--color-text-secondary); text-decoration: none; }
.breadcrumb a:hover { color: var(--color-accent); }

.name {
  font-size: clamp(var(--text-2xl), 6vw, var(--text-3xl));
  font-weight: var(--font-weight-black);
  text-transform: uppercase;
  letter-spacing: -0.04em;
  line-height: 0.95;
}

.bio {
  font-size: var(--text-base);
  color: var(--color-text-secondary);
  line-height: var(--line-height-body);
  max-width: var(--prose-max-width);
  margin-top: var(--space-md);
}

.nationality {
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-label);
  color: var(--color-text-tertiary);
  margin-top: var(--space-sm);
}

.filters {
  display: flex;
  gap: 0;
  border-bottom: var(--border-width) solid var(--color-border);
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}
.filters::-webkit-scrollbar { display: none; }

.filterButton {
  font-family: var(--font-family-mono);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-label);
  color: var(--color-text-secondary);
  background: none;
  border: none;
  border-right: var(--border-width) solid var(--color-border);
  padding: var(--space-sm) var(--space-md);
  cursor: pointer;
  min-height: var(--touch-target-min);
  white-space: nowrap;
}

.filterButton:hover { color: var(--color-text); }
.filterButtonActive { color: var(--color-accent); font-weight: var(--font-weight-bold); }
```

- [ ] **Step 4: Commit**

```bash
git add packages/ui/src/components/ColorPalette.module.css packages/ui/src/components/ConfirmDialog.module.css packages/ui/src/views/ArtistPage.module.css
git commit -m "feat: remaining components — flat industrial styling"
```

---

## Task 10: Storybook Design System Update

**Files:**
- Modify: `packages/ui/.storybook/preview.tsx`
- Modify: `packages/ui/src/tokens/Tokens.stories.tsx`
- Modify: existing story files to update for Lightning theme

- [ ] **Step 1: Update Storybook preview.tsx for Lightning**

Update the theme decorator to apply Lightning tokens by default. Remove the old theme toolbar options, replace with Lightning (light) and Lightning Dark.

- [ ] **Step 2: Update Tokens.stories.tsx**

Update the design token documentation story to reflect the new Lightning palette (white bg, monochrome grays, #00FF47 accent, 0px radii, no shadows).

- [ ] **Step 3: Verify Storybook builds**

Run: `cd packages/ui && npx storybook build -o storybook-static`
Expected: Clean build with no errors.

- [ ] **Step 4: Commit**

```bash
git add packages/ui/.storybook/ packages/ui/src/tokens/Tokens.stories.tsx
git commit -m "feat: Storybook — Lightning theme documentation"
```

---

## Task 11: Playwright E2E Test Updates

**Files:**
- Modify: `e2e/tests/gallery-polish.spec.ts`
- Modify: `e2e/tests/theme.spec.ts`
- Modify: `e2e/tests/smoke.spec.ts`

- [ ] **Step 1: Update gallery-polish.spec.ts**

Update color assertions from dark theme values to Lightning values. Update grid layout assertions for the new CSS Grid (not flexbox).

- [ ] **Step 2: Update theme.spec.ts**

Replace dark theme assertions with Lightning light/dark mode switching. Verify `#00FF47` accent color is applied.

- [ ] **Step 3: Run Playwright tests**

Run: `cd e2e && npx playwright test --project=chromium`
Expected: All tests pass (may need to update selectors if badge text changed to `"LIVE"`).

- [ ] **Step 4: Commit**

```bash
git add e2e/
git commit -m "test: update E2E tests for Lightning theme"
```

---

## Task 12: Cypress Component Test Updates

**Files:**
- Modify: existing `*.cy.tsx` files in `packages/ui/src/components/`

- [ ] **Step 1: Update ArtworkCard.cy.tsx**

Update to check for `"LIVE"` badge text (with quotation marks). Verify flat styling (no border-radius).

- [ ] **Step 2: Update ThemeSwitching.cy.tsx**

Replace theme assertions for Lightning palette.

- [ ] **Step 3: Run Cypress component tests**

Run: `cd packages/ui && npx cypress run --component`
Expected: All component tests pass.

- [ ] **Step 4: Commit**

```bash
git add packages/ui/src/components/*.cy.tsx
git commit -m "test: update Cypress component tests for Lightning theme"
```

---

## Task 13: TypeScript & Lint Verification

- [ ] **Step 1: Run TypeScript check**

Run: `cd packages/ui && npx tsc --noEmit`
Expected: No type errors.

- [ ] **Step 2: Run ESLint**

Run: `cd packages/ui && npm run lint`
Expected: No lint errors.

- [ ] **Step 3: Run Vite build**

Run: `cd packages/ui && npm run build`
Expected: Clean production build.

- [ ] **Step 4: Final commit if any fixes needed**

```bash
git add -A
git commit -m "chore: fix lint and type errors from Lightning theme migration"
```
