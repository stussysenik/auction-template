import { test, expect } from '@playwright/test';
import { GalleryPage } from '../pages/GalleryPage';

/**
 * Gallery Polish E2E Tests
 *
 * Covers the gallery grid layout and artwork card status badges:
 *   1. Gallery renders with cards — artwork cards are visible and the grid
 *      container uses CSS Grid (`display: grid` / `grid-template-columns`)
 *   2. Mobile viewport (375px) — single-column layout, no horizontal scroll
 *   3. Status badges — "LIVE" badge (Abloh quotation-mark style) has a dot
 *      indicator; "Sold" renders a full-image overlay
 *
 * API strategy: `GET /api/artworks` is intercepted with `page.route()` so
 * the tests run without a live backend. The mock data is tailored per test to
 * exercise the badge variants we need.
 */

// ── Shared mock data ──────────────────────────────────────────────────────────

/** Artwork in each status bucket so we can test every badge variant. */
const MOCK_ARTWORKS_MIXED = [
  {
    id: 1,
    title: 'Ocean Dusk',
    artist_name: 'Alice',
    image_url: 'https://picsum.photos/seed/ocean/400/300',
    current_price: 1200,
    status: 'active',
  },
  {
    id: 2,
    title: 'City Rain',
    artist_name: 'Bob',
    image_url: 'https://picsum.photos/seed/city/400/300',
    current_price: null,
    status: 'sold',
  },
  {
    id: 3,
    title: 'Desert Wind',
    artist_name: 'Clara',
    image_url: 'https://picsum.photos/seed/desert/400/300',
    current_price: 800,
    status: 'upcoming',
  },
];

/** Minimal list used for layout-only tests (no special status needed). */
const MOCK_ARTWORKS_BASIC = [
  {
    id: 10,
    title: 'Mountain Blue',
    artist_name: 'Diana',
    image_url: 'https://picsum.photos/seed/mountain/400/300',
    current_price: 500,
    status: 'upcoming',
  },
  {
    id: 11,
    title: 'Forest Night',
    artist_name: 'Evan',
    image_url: 'https://picsum.photos/seed/forest/400/300',
    current_price: 750,
    status: 'upcoming',
  },
  {
    id: 12,
    title: 'River Song',
    artist_name: 'Fiona',
    image_url: 'https://picsum.photos/seed/river/400/300',
    current_price: null,
    status: 'upcoming',
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Intercepts GET /api/artworks and returns `artworks` as JSON.
 * Must be called before page.goto() / gallery.goto().
 */
async function mockArtworkList(
  page: import('@playwright/test').Page,
  artworks: typeof MOCK_ARTWORKS_MIXED
) {
  await page.route('**/api/artworks**', (route) => {
    if (route.request().method() === 'GET') {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(artworks),
      });
    } else {
      route.continue();
    }
  });
}

// ── Test suite ────────────────────────────────────────────────────────────────

test.describe('Gallery Polish', () => {
  // ── 1. Cards are visible and container uses CSS Grid ──────────────────────

  test.describe('Grid layout', () => {
    test('gallery renders artwork cards on the home page', async ({ page }) => {
      const gallery = new GalleryPage(page);
      await mockArtworkList(page, MOCK_ARTWORKS_BASIC);
      await gallery.goto();

      // At least one card must be visible
      await expect(gallery.artworkCards.first()).toBeVisible({ timeout: 5000 });

      // All three mock cards should be in the DOM
      const count = await gallery.getCardCount();
      expect(count).toBe(MOCK_ARTWORKS_BASIC.length);
    });

    test('gallery grid container uses CSS Grid layout', async ({ page }) => {
      const gallery = new GalleryPage(page);
      await mockArtworkList(page, MOCK_ARTWORKS_BASIC);
      await gallery.goto();

      // Wait for cards to render before querying layout
      await expect(gallery.artworkCards.first()).toBeVisible({ timeout: 5000 });

      // The GalleryGrid root element uses CSS Grid (`display: grid` with
      // `grid-template-columns`, see GalleryGrid.module.css .grid).
      // We query the computed display of the card's parent to confirm.
      const display = await page.evaluate(() => {
        const card = document.querySelector('[data-testid="artwork-card"]');
        if (!card) return null;
        // The card is a direct child of .grid
        const grid = card.parentElement;
        if (!grid) return null;
        return getComputedStyle(grid).display;
      });

      expect(display).toBe('grid');
    });

    test('artwork titles and artist names are visible on cards', async ({ page }) => {
      const gallery = new GalleryPage(page);
      await mockArtworkList(page, MOCK_ARTWORKS_BASIC);
      await gallery.goto();

      await expect(gallery.artworkCards.first()).toBeVisible({ timeout: 5000 });

      // Titles are rendered as h3[data-testid="artwork-title"]
      await expect(page.getByTestId('artwork-title').first()).toBeVisible();
      await expect(page.getByTestId('artist-name').first()).toBeVisible();
    });
  });

  // ── 2. Mobile viewport ───────────────────────────────────────────────────

  test.describe('Mobile layout (375px)', () => {
    test('gallery renders in a single column without horizontal scroll', async ({ page }) => {
      // Set a narrow mobile viewport before navigating
      await page.setViewportSize({ width: 375, height: 812 });

      const gallery = new GalleryPage(page);
      await mockArtworkList(page, MOCK_ARTWORKS_BASIC);
      await gallery.goto();

      await expect(gallery.artworkCards.first()).toBeVisible({ timeout: 5000 });

      // Verify no horizontal scrollbar: scrollWidth should not exceed clientWidth
      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(hasHorizontalScroll).toBe(false);
    });

    test('cards stretch to full width on mobile (max-width: 100%)', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });

      const gallery = new GalleryPage(page);
      await mockArtworkList(page, MOCK_ARTWORKS_BASIC);
      await gallery.goto();

      await expect(gallery.artworkCards.first()).toBeVisible({ timeout: 5000 });

      // Each card should be close to the viewport width on mobile.
      // GalleryGrid.module.css uses `grid-template-columns: 1fr` at ≤639px,
      // so each card spans the full grid width.
      const cardWrapper = page.locator('[data-testid="artwork-card"]').first();
      const box = await cardWrapper.boundingBox();
      // Card should take up most of the 375px viewport (at least 300px)
      expect(box?.width).toBeGreaterThanOrEqual(300);
    });
  });

  // ── 3. Status badges ──────────────────────────────────────────────────────

  test.describe('Status badges', () => {
    test('"LIVE" badge is visible with quoted uppercase text and a dot indicator', async ({ page }) => {
      const gallery = new GalleryPage(page);
      await mockArtworkList(page, MOCK_ARTWORKS_MIXED);
      await gallery.goto();

      // Wait for the grid to populate
      await expect(gallery.artworkCards.first()).toBeVisible({ timeout: 5000 });

      // The Live badge is rendered as `data-testid="status-badge"` inside the
      // active artwork's card (ArtworkCard.tsx line 54).
      const liveBadge = page
        .locator('[data-testid="artwork-card"]')
        .filter({ hasText: 'Ocean Dusk' })
        .locator('[data-testid="status-badge"]');

      await expect(liveBadge).toBeVisible();
      // Lightning theme: badge renders "LIVE" with Abloh-style quotation marks
      await expect(liveBadge).toContainText('"LIVE"');

      // The pulsing dot (.liveDot) is a sibling <span> inside the badge
      // It is present in the DOM even in reduced-motion environments.
      const dotCount = await liveBadge.locator('span').count();
      // Two inner spans: one for the dot, one for the "LIVE" text
      expect(dotCount).toBeGreaterThanOrEqual(1);
    });

    test('"Sold" artwork has a full-image overlay badge', async ({ page }) => {
      const gallery = new GalleryPage(page);
      await mockArtworkList(page, MOCK_ARTWORKS_MIXED);
      await gallery.goto();

      await expect(gallery.artworkCards.first()).toBeVisible({ timeout: 5000 });

      // The sold overlay uses `aria-label="Sold"` (ArtworkCard.tsx line 65)
      const soldOverlay = page
        .locator('[data-testid="artwork-card"]')
        .filter({ hasText: 'City Rain' })
        .locator('[data-testid="status-badge"][aria-label="Sold"]');

      await expect(soldOverlay).toBeVisible();

      // The overlay must cover the image: computed position should be absolute
      // with inset: 0 (i.e., width == height of the image container).
      const position = await soldOverlay.evaluate((el) => getComputedStyle(el).position);
      expect(position).toBe('absolute');
    });

    test('"LIVE" badge dot is present in the DOM', async ({ page }) => {
      const gallery = new GalleryPage(page);
      await mockArtworkList(page, MOCK_ARTWORKS_MIXED);
      await gallery.goto();

      await expect(gallery.artworkCards.first()).toBeVisible({ timeout: 5000 });

      // The pulsing dot has aria-hidden="true" and no text content.
      // We locate it as the first <span> inside the Live badge.
      const liveBadge = page
        .locator('[data-testid="artwork-card"]')
        .filter({ hasText: 'Ocean Dusk' })
        .locator('[data-testid="status-badge"]');

      await expect(liveBadge).toBeVisible();

      // The dot span (liveDot CSS class) is the first child span
      const dot = liveBadge.locator('span').first();
      await expect(dot).toBeInViewport();

      const width = await dot.evaluate((el) => getComputedStyle(el).width);
      // dot is 6px wide per .liveDot CSS rule
      expect(width).toBe('6px');
    });
  });
});
