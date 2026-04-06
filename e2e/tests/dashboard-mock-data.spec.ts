import { test, expect } from '@playwright/test';

/**
 * Dashboard Mock Data E2E Tests
 *
 * Verifies that the artist dashboard and its sub-pages render populated
 * data from the mock endpoints:
 *   1. /dashboard — stat cards render with numeric values
 *   2. /dashboard/artworks — artwork list is populated
 *   3. /dashboard/payments — payment history table renders
 *
 * Auth strategy: GET /auth/me is intercepted with page.route() to inject
 * an artist session. All API endpoints are mocked so the tests run
 * without a live backend.
 */

// ── Shared mock data ──────────────────────────────────────────────────────────

const MOCK_USER = {
  id: 1,
  email: 'test@example.com',
  role: 'artist',
  artist: { id: 1, name: 'MillerScottie' },
};

const MOCK_DASHBOARD = {
  active_listings_count: 8,
  ongoing_auctions_count: 3,
  total_revenue_cents: 4_250_000,
  sales_history: [
    {
      id: 1,
      amount_cents: 500_000,
      currency: 'USD',
      status: 'completed',
      created_at: '2026-03-01T12:00:00Z',
      artwork: { id: 1, title: 'Bangkok Transit' },
    },
  ],
  sales_total: 12,
  sales_page: 1,
  sales_per_page: 5,
  pending_payouts: [],
};

const MOCK_ARTWORKS = [
  {
    id: 1,
    title: 'Bangkok Transit',
    status: 'listed',
    starting_price_cents: 500_000,
    medium: 'oil',
    auction_mode: 'timed',
    artwork_images: [],
  },
  {
    id: 2,
    title: 'Night Temple',
    status: 'draft',
    starting_price_cents: 400_000,
    medium: 'oil',
    auction_mode: 'timed',
    artwork_images: [],
  },
  {
    id: 7,
    title: 'E11EVEN Vodka Bottle Art',
    status: 'sold',
    starting_price_cents: 350_000,
    medium: 'digital',
    auction_mode: 'timed',
    artwork_images: [],
  },
];

const MOCK_PAYMENTS = [
  {
    id: 1,
    artwork: { id: 1, title: 'Bangkok Transit' },
    buyer_email: 'collector@example.com',
    amount_cents: 500_000,
    status: 'payout_completed',
    payout_status: 'completed',
    created_at: '2026-03-01T12:00:00Z',
  },
  {
    id: 2,
    artwork: { id: 7, title: 'E11EVEN Vodka Bottle Art' },
    buyer_email: 'buyer@example.com',
    amount_cents: 550_000,
    status: 'captured',
    payout_status: 'pending',
    created_at: '2026-02-28T16:00:00Z',
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

async function mockAuth(page: import('@playwright/test').Page) {
  await page.route('**/auth/me', (route) => {
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_USER),
    });
  });
}

async function mockDashboardApi(page: import('@playwright/test').Page) {
  await page.route('**/api/dashboard', (route) => {
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_DASHBOARD),
    });
  });
}

async function mockArtworkList(page: import('@playwright/test').Page) {
  await page.route('**/api/artworks**', (route) => {
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_ARTWORKS),
    });
  });
}

async function mockPayments(page: import('@playwright/test').Page) {
  await page.route('**/api/payments**', (route) => {
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_PAYMENTS),
    });
  });
}

// ── Test suite ────────────────────────────────────────────────────────────────

test.describe('Dashboard Mock Data', () => {
  // ── 1. Dashboard overview — stat cards ────────────────────────────────────

  test('/dashboard shows stat cards with populated numbers', async ({ page }) => {
    await mockAuth(page);
    await mockDashboardApi(page);
    await page.goto('/dashboard');

    // Wait for stats section to be visible
    const statsSection = page.locator('section[aria-label="Overview statistics"]');
    await expect(statsSection).toBeVisible({ timeout: 5000 });

    // Stat values should not be empty — verify numeric content
    await expect(page.getByText('8').first()).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('3').first()).toBeVisible();
  });

  test('/dashboard stat cards show all four labels', async ({ page }) => {
    await mockAuth(page);
    await mockDashboardApi(page);
    await page.goto('/dashboard');

    await expect(page.getByText('Active Listings')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Ongoing Auctions')).toBeVisible();
    await expect(page.getByText('Revenue')).toBeVisible();
    await expect(page.getByText('Sales')).toBeVisible();
  });

  // ── 2. Artwork list ──────────────────────────────────────────────────────

  test('/dashboard/artworks shows populated artwork list', async ({ page }) => {
    await mockAuth(page);
    await mockArtworkList(page);
    await page.goto('/dashboard/artworks');

    // The artwork list should be visible
    const artworkList = page.locator('ul[aria-label="Artwork list"]');
    await expect(artworkList).toBeVisible({ timeout: 5000 });

    // Verify specific artworks appear in the list
    await expect(page.getByText('Bangkok Transit')).toBeVisible();
    await expect(page.getByText('Night Temple')).toBeVisible();
  });

  test('/dashboard/artworks shows correct status badges', async ({ page }) => {
    await mockAuth(page);
    await mockArtworkList(page);
    await page.goto('/dashboard/artworks');

    // The list should render with status badges
    const artworkList = page.locator('ul[aria-label="Artwork list"]');
    await expect(artworkList).toBeVisible({ timeout: 5000 });

    // Both "listed" and "draft" status badges should appear
    await expect(page.locator('span').filter({ hasText: 'listed' }).first()).toBeVisible();
    await expect(page.locator('span').filter({ hasText: 'draft' }).first()).toBeVisible();
  });

  // ── 3. Payment history ───────────────────────────────────────────────────

  test('/dashboard/payments shows the payment history table', async ({ page }) => {
    await mockAuth(page);
    await mockPayments(page);
    await page.goto('/dashboard/payments');

    // The heading "Payments" must render
    await expect(page.getByRole('heading', { name: 'Payments' })).toBeVisible({ timeout: 5000 });

    // Payment table should have rows
    await expect(page.locator('table')).toBeVisible();

    // Verify specific payment data is rendered
    await expect(page.getByText('Bangkok Transit')).toBeVisible();
    await expect(page.getByText('collector@example.com')).toBeVisible();
  });

  test('/dashboard/payments shows summary stat cards', async ({ page }) => {
    await mockAuth(page);
    await mockPayments(page);
    await page.goto('/dashboard/payments');

    // Summary stat labels should be visible
    await expect(page.getByText('Total Earned')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Pending Payout')).toBeVisible();
    await expect(page.getByText('Transactions')).toBeVisible();
  });
});
