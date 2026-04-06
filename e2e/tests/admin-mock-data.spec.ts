import { test, expect } from '@playwright/test';

/**
 * Admin Mock Data E2E Tests
 *
 * Verifies that the admin dashboard and its sub-pages render populated
 * data from the mock endpoints:
 *   1. /admin — stat cards show populated data
 *   2. /admin/artists — artists table has rows
 *   3. /admin/users — users table has rows
 *
 * Auth strategy: GET /auth/me is intercepted with page.route() to inject
 * an admin session. All API endpoints are mocked so the tests run
 * without a live backend.
 */

// ── Shared mock data ──────────────────────────────────────────────────────────

const MOCK_ADMIN_USER = {
  id: 99,
  email: 'admin@example.com',
  role: 'admin',
  artist: null,
};

const MOCK_STATS = {
  total_artists: 1,
  total_artworks: 30,
  active_auctions: 8,
  total_revenue_cents: 12_500_000,
  total_users: 10,
};

const MOCK_ARTISTS = [
  {
    id: 1,
    name: 'MillerScottie',
    nationality: 'TH',
    artworks_count: 30,
    stripe_connect_status: 'active',
    suspended: false,
    created_at: '2024-01-10T00:00:00Z',
  },
  {
    id: 2,
    name: 'Kaia Nakamura',
    nationality: 'JP',
    artworks_count: 5,
    stripe_connect_status: 'pending',
    suspended: false,
    created_at: '2025-01-10T12:30:00Z',
  },
];

const MOCK_USERS = [
  {
    id: 1,
    email: 'sim@millerscottie.com',
    role: 'artist',
    artist_id: 1,
    created_at: '2024-01-01T00:00:00Z',
  },
  {
    id: 2,
    email: 'admin@mlscstudio.com',
    role: 'admin',
    artist_id: null,
    created_at: '2024-06-01T00:00:00Z',
  },
  {
    id: 3,
    email: 'collector_42@gmail.com',
    role: 'buyer',
    artist_id: null,
    created_at: '2025-01-20T14:30:00Z',
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

async function mockAdminAuth(page: import('@playwright/test').Page) {
  await page.route('**/auth/me', (route) => {
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_ADMIN_USER),
    });
  });
}

async function mockAdminStats(page: import('@playwright/test').Page) {
  await page.route('**/api/admin/stats', (route) => {
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_STATS),
    });
  });
}

async function mockAdminArtists(page: import('@playwright/test').Page) {
  await page.route('**/api/admin/artists**', (route) => {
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

async function mockAdminUsers(page: import('@playwright/test').Page) {
  await page.route('**/api/admin/users**', (route) => {
    if (route.request().method() === 'GET') {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_USERS),
      });
    } else {
      route.continue();
    }
  });
}

// ── Test suite ────────────────────────────────────────────────────────────────

test.describe('Admin Mock Data', () => {
  // ── 1. Admin overview — stat cards with populated data ────────────────────

  test('/admin shows stat cards with populated numeric values', async ({ page }) => {
    await mockAdminAuth(page);
    await mockAdminStats(page);
    await page.goto('/admin');

    // All five stat labels must appear
    await expect(page.getByText('Total Artists')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Total Artworks')).toBeVisible();
    await expect(page.getByText('Active Auctions')).toBeVisible();
    await expect(page.getByText('Revenue')).toBeVisible();
    await expect(page.getByText('Total Users')).toBeVisible();

    // Verify specific numeric values from the mock
    await expect(page.getByText('30')).toBeVisible();
    await expect(page.getByText('8')).toBeVisible();
    await expect(page.getByText('10')).toBeVisible();
  });

  // ── 2. Artists table has rows ─────────────────────────────────────────────

  test('/admin/artists shows the artists table with rows', async ({ page }) => {
    await mockAdminAuth(page);
    await mockAdminArtists(page);
    await page.goto('/admin/artists');

    // The heading "Artists" must render
    await expect(page.getByRole('heading', { name: 'Artists' })).toBeVisible({ timeout: 5000 });

    // Verify that artist names appear in the table
    await expect(page.getByText('MillerScottie')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Kaia Nakamura')).toBeVisible();
  });

  test('/admin/artists shows artist metadata (nationality, artworks count)', async ({ page }) => {
    await mockAdminAuth(page);
    await mockAdminArtists(page);
    await page.goto('/admin/artists');

    await expect(page.getByText('MillerScottie')).toBeVisible({ timeout: 5000 });

    // Nationality codes should be visible
    await expect(page.getByText('TH')).toBeVisible();
    await expect(page.getByText('JP')).toBeVisible();
  });

  // ── 3. Users table has rows ───────────────────────────────────────────────

  test('/admin/users shows the users table with rows', async ({ page }) => {
    await mockAdminAuth(page);
    await mockAdminUsers(page);
    await page.goto('/admin/users');

    // The heading "Users" must render
    await expect(page.getByRole('heading', { name: 'Users' })).toBeVisible({ timeout: 5000 });

    // Verify that user emails appear in the table
    await expect(page.getByText('sim@millerscottie.com')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('admin@mlscstudio.com')).toBeVisible();
    await expect(page.getByText('collector_42@gmail.com')).toBeVisible();
  });

  test('/admin/users shows user roles', async ({ page }) => {
    await mockAdminAuth(page);
    await mockAdminUsers(page);
    await page.goto('/admin/users');

    await expect(page.getByText('sim@millerscottie.com')).toBeVisible({ timeout: 5000 });

    // Role labels should be present (at least "artist", "admin", "buyer")
    await expect(page.getByText('artist').first()).toBeVisible();
    await expect(page.getByText('admin').first()).toBeVisible();
    await expect(page.getByText('buyer').first()).toBeVisible();
  });
});
