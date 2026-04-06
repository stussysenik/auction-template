import { test, expect } from '@playwright/test';

/**
 * Auction Page E2E Tests
 *
 * Covers the two-panel auction detail view at /auctions/:id:
 *   1. Two-panel layout renders with image and controls
 *   2. Artwork image loads
 *   3. Auction controls render (bid form or buy button depending on mode)
 *   4. Mock data populates correctly (artwork title, price visible)
 *   5. Sold status shows "Sold" indicator
 *
 * API strategy: GET /api/artworks/:id and GET /api/auctions/:id are
 * intercepted with page.route() so the tests run without a live backend.
 * The mock data matches the MOCK_ARTWORK_DETAILS and MOCK_AUCTIONS
 * structures in packages/ui/src/lib/mock.ts.
 */

// ── Shared mock data ──────────────────────────────────────────────────────────

const MOCK_ARTWORK_1 = {
  id: 1,
  title: 'Bangkok Transit',
  description: 'Oil on canvas inspired by the BTS Skytrain system.',
  medium: 'Oil on canvas',
  dimensions: '120 x 90 cm',
  year: 2025,
  image_url: 'https://placehold.co/800x600/f0f0f0/333?text=Bangkok+Transit',
  artist: { id: 1, name: 'MillerScottie', slug: 'millerscottie' },
  auction: {
    id: 1,
    current_price: 5000,
    min_increment: 100,
    time_remaining: 3600,
    status: 'active',
    bid_history: [],
  },
};

const MOCK_AUCTION_1 = {
  id: 1,
  artwork_title: 'Bangkok Transit',
  current_price: 5000,
  min_increment: 100,
  time_remaining: 3600,
  status: 'active',
  bid_history: [],
  mode: 'timed',
  inventory_count: 1,
  starts_at: null,
};

const MOCK_ARTWORK_7 = {
  id: 7,
  title: 'E11EVEN Vodka Bottle Art',
  description: 'Commercial art direction for E11EVEN Miami.',
  medium: 'Digital illustration',
  dimensions: 'Product label',
  year: 2025,
  image_url: 'https://placehold.co/800x600/f0f0f0/333?text=E11EVEN',
  artist: { id: 1, name: 'MillerScottie', slug: 'millerscottie' },
  auction: {
    id: 7,
    current_price: 5500,
    min_increment: 100,
    time_remaining: 0,
    status: 'sold',
    bid_history: [],
  },
};

const MOCK_AUCTION_7 = {
  id: 7,
  artwork_title: 'E11EVEN Vodka Bottle Art',
  current_price: 5500,
  min_increment: 100,
  time_remaining: 0,
  status: 'sold',
  bid_history: [],
  mode: 'timed',
  inventory_count: 0,
  starts_at: null,
};

// ── Helpers ───────────────────────────────────────────────────────────────────

async function mockAuctionEndpoints(
  page: import('@playwright/test').Page,
  artworkId: number,
  artworkData: typeof MOCK_ARTWORK_1,
  auctionData: typeof MOCK_AUCTION_1
) {
  await page.route(`**/api/artworks/${artworkId}`, (route) => {
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(artworkData),
    });
  });
  await page.route(`**/api/auctions/${artworkId}`, (route) => {
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(auctionData),
    });
  });
}

// ── Test suite ────────────────────────────────────────────────────────────────

test.describe('Auction Page', () => {
  // ── 1. Two-panel layout ──────────────────────────────────────────────────

  test('navigating to /auctions/1 renders the two-panel layout', async ({ page }) => {
    await mockAuctionEndpoints(page, 1, MOCK_ARTWORK_1, MOCK_AUCTION_1);
    await page.goto('/auctions/1');

    // The auction title must render in the controls panel
    await expect(page.locator('[data-testid="auction-title"]')).toBeVisible({ timeout: 8000 });

    // The image panel and controls panel should both be present
    await expect(page.locator('[data-testid="auction-image"]')).toBeVisible();
  });

  // ── 2. Artwork image loads ───────────────────────────────────────────────

  test('artwork image renders with correct alt text', async ({ page }) => {
    await mockAuctionEndpoints(page, 1, MOCK_ARTWORK_1, MOCK_AUCTION_1);
    await page.goto('/auctions/1');

    const image = page.locator('[data-testid="auction-image"]');
    await expect(image).toBeVisible({ timeout: 8000 });
    await expect(image).toHaveAttribute('alt', 'Bangkok Transit');
  });

  // ── 3. Auction controls render ───────────────────────────────────────────

  test('timed auction shows bid form when active', async ({ page }) => {
    await mockAuctionEndpoints(page, 1, MOCK_ARTWORK_1, MOCK_AUCTION_1);
    await page.goto('/auctions/1');

    // Bid input and place-bid button should be visible for an active timed auction
    await expect(page.locator('[data-testid="bid-input"]')).toBeVisible({ timeout: 8000 });
    await expect(page.locator('[data-testid="place-bid"]')).toBeVisible();
  });

  // ── 4. Mock data populates correctly ─────────────────────────────────────

  test('artwork title "Bangkok Transit" is displayed', async ({ page }) => {
    await mockAuctionEndpoints(page, 1, MOCK_ARTWORK_1, MOCK_AUCTION_1);
    await page.goto('/auctions/1');

    await expect(page.locator('[data-testid="auction-title"]')).toContainText('Bangkok Transit', {
      timeout: 8000,
    });
  });

  test('current price is visible', async ({ page }) => {
    await mockAuctionEndpoints(page, 1, MOCK_ARTWORK_1, MOCK_AUCTION_1);
    await page.goto('/auctions/1');

    await expect(page.locator('[data-testid="current-price"]')).toBeVisible({ timeout: 8000 });
    await expect(page.locator('[data-testid="current-price"]')).toContainText('5,000');
  });

  test('artist name links to the artist profile', async ({ page }) => {
    await mockAuctionEndpoints(page, 1, MOCK_ARTWORK_1, MOCK_AUCTION_1);
    await page.goto('/auctions/1');

    const artistLink = page.locator('[data-testid="artist-link"]');
    await expect(artistLink).toBeVisible({ timeout: 8000 });
    await expect(artistLink).toContainText('MillerScottie');
  });

  // ── 5. Sold status ──────────────────────────────────────────────────────

  test('/auctions/7 shows "Sold" status indicator', async ({ page }) => {
    await mockAuctionEndpoints(page, 7, MOCK_ARTWORK_7, MOCK_AUCTION_7);
    await page.goto('/auctions/7');

    const statusBadge = page.locator('[data-testid="auction-status"]');
    await expect(statusBadge).toBeVisible({ timeout: 8000 });
    await expect(statusBadge).toContainText('Sold');
  });

  test('/auctions/7 hides bid form for sold auction', async ({ page }) => {
    await mockAuctionEndpoints(page, 7, MOCK_ARTWORK_7, MOCK_AUCTION_7);
    await page.goto('/auctions/7');

    // Wait for the page to load
    await expect(page.locator('[data-testid="auction-title"]')).toBeVisible({ timeout: 8000 });

    // Bid form should not be present for a sold auction
    await expect(page.locator('[data-testid="bid-input"]')).not.toBeVisible();
  });
});
