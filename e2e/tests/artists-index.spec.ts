import { test, expect } from '@playwright/test';

/**
 * Artists Index E2E Tests
 *
 * Covers the public artists listing page at /artists:
 *   1. Grid renders with artist cards
 *   2. At least one artist card shows MillerScottie
 *   3. Clicking an artist card navigates to their profile
 *
 * API strategy: GET /api/artists is intercepted with page.route() so
 * the tests run without a live backend. The mock data matches the
 * MOCK_ARTISTS structure in packages/ui/src/lib/mock.ts.
 */

// ── Shared mock data ──────────────────────────────────────────────────────────

const MOCK_ARTISTS = [
  {
    id: 1,
    name: 'MillerScottie',
    slug: 'millerscottie',
    nationality: 'TH',
    artworks: [{ id: 1 }, { id: 2 }, { id: 3 }],
    profile_image_url: 'https://placehold.co/120x120/f0f0f0/333?text=MS',
  },
  {
    id: 2,
    name: 'Kaia Nakamura',
    slug: 'kaia-nakamura',
    nationality: 'JP',
    artworks: [{ id: 10 }],
    profile_image_url: null,
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

async function mockArtistList(page: import('@playwright/test').Page) {
  await page.route('**/api/artists**', (route) => {
    if (route.request().method() === 'GET') {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_ARTISTS),
      });
    } else {
      route.continue();
    }
  });
}

// ── Test suite ────────────────────────────────────────────────────────────────

test.describe('Artists Index', () => {
  // ── 1. Grid renders ───────────────────────────────────────────────────────

  test('navigating to /artists renders the artists heading', async ({ page }) => {
    await mockArtistList(page);
    await page.goto('/artists');

    await expect(page.getByRole('heading', { name: 'Artists' })).toBeVisible({ timeout: 5000 });
  });

  test('artist cards are visible in the grid', async ({ page }) => {
    await mockArtistList(page);
    await page.goto('/artists');

    // Wait for cards to render (ArtistCard renders as role="button")
    const cards = page.locator('[role="button"]');
    await expect(cards.first()).toBeVisible({ timeout: 5000 });

    // Should show at least the two mock artists
    const count = await cards.count();
    expect(count).toBeGreaterThanOrEqual(2);
  });

  // ── 2. MillerScottie card ─────────────────────────────────────────────────

  test('at least one artist card shows MillerScottie', async ({ page }) => {
    await mockArtistList(page);
    await page.goto('/artists');

    // MillerScottie name should be visible within a card
    await expect(page.getByText('MillerScottie')).toBeVisible({ timeout: 5000 });
  });

  test('artist card displays nationality and work count', async ({ page }) => {
    await mockArtistList(page);
    await page.goto('/artists');

    // MillerScottie has nationality "TH" and 3 works
    await expect(page.getByText('TH')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('3 works')).toBeVisible();
  });

  // ── 3. Navigation to artist profile ───────────────────────────────────────

  test('clicking an artist card navigates to /artists/millerscottie', async ({ page }) => {
    await mockArtistList(page);
    await page.goto('/artists');

    // Click the MillerScottie card
    const millerCard = page.locator('[role="button"]').filter({ hasText: 'MillerScottie' });
    await expect(millerCard).toBeVisible({ timeout: 5000 });
    await millerCard.click();

    // Should navigate to the artist profile page
    await expect(page).toHaveURL(/\/artists\/millerscottie/, { timeout: 5000 });
  });
});
