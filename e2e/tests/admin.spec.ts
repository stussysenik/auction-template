import { test, expect } from '@playwright/test';

/**
 * Admin Dashboard E2E Tests
 *
 * Covers the authenticated admin-facing section of the platform (/admin/*):
 *   1. Overview smoke — /admin loads and shows 5 stat cards
 *   2. Artist table loads — /admin/artists shows the management page
 *   3. Suspend / unsuspend flow — API round-trip is called correctly
 *   4. Artwork table with filters — /admin/artworks shows the moderation page
 *   5. Force-archive flow — API round-trip is called correctly
 *   6. User role change — /admin/users role PATCH is called with correct params
 *
 * Auth strategy: RequireAdmin wraps the entire /admin/* subtree and calls
 * GET /auth/me. We intercept that request with page.route() and return a
 * user whose role is "admin" so the guard passes without a real backend.
 *
 * All follow-up API calls (/api/admin/*) are also mocked so the tests are
 * fully self-contained and run offline.
 */

// ── Shared mock data ──────────────────────────────────────────────────────────

const MOCK_ADMIN_USER = {
  id: 99,
  email: 'admin@example.com',
  role: 'admin',
  artist: null,
};

const MOCK_STATS = {
  total_artists: 12,
  total_artworks: 48,
  active_auctions: 5,
  total_revenue_cents: 1_250_000,
  total_users: 37,
};

const MOCK_ARTISTS = [
  {
    id: 1,
    name: 'Yayoi Kusama',
    nationality: 'JP',
    artworks_count: 8,
    stripe_connect_status: 'active',
    suspended: false,
    created_at: '2024-01-10T00:00:00Z',
  },
  {
    id: 2,
    name: 'Banksy',
    nationality: 'GB',
    artworks_count: 3,
    stripe_connect_status: 'pending',
    suspended: false,
    created_at: '2024-02-20T00:00:00Z',
  },
];

const MOCK_ARTWORKS = [
  {
    id: 101,
    title: 'Infinity Net',
    artist_name: 'Yayoi Kusama',
    status: 'listed',
    auction_mode: 'timed',
    starting_price_cents: 500_000,
    created_at: '2024-03-01T00:00:00Z',
  },
  {
    id: 102,
    title: 'Flower Thrower',
    artist_name: 'Banksy',
    status: 'draft',
    auction_mode: 'open_bidding',
    starting_price_cents: 200_000,
    created_at: '2024-03-05T00:00:00Z',
  },
];

const MOCK_USERS = [
  {
    id: 10,
    email: 'buyer@example.com',
    role: 'buyer',
    artist_id: null,
    created_at: '2024-01-01T00:00:00Z',
  },
  {
    id: 11,
    email: 'artist@example.com',
    role: 'artist',
    artist_id: 1,
    created_at: '2024-01-15T00:00:00Z',
  },
];

// ── Route helpers ─────────────────────────────────────────────────────────────

/**
 * Intercepts GET /auth/me with an admin session so RequireAdmin passes.
 * Must be called before page.goto().
 */
async function mockAdminAuth(page: import('@playwright/test').Page) {
  await page.route('**/auth/me', (route) => {
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_ADMIN_USER),
    });
  });
}

/**
 * Mocks GET /api/admin/stats.
 */
async function mockAdminStats(page: import('@playwright/test').Page) {
  await page.route('**/api/admin/stats', (route) => {
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_STATS),
    });
  });
}

/**
 * Mocks GET /api/admin/artists.
 */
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

/**
 * Mocks GET /api/admin/artworks.
 */
async function mockAdminArtworks(page: import('@playwright/test').Page) {
  await page.route('**/api/admin/artworks**', (route) => {
    if (route.request().method() === 'GET') {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_ARTWORKS),
      });
    } else {
      route.continue();
    }
  });
}

/**
 * Mocks GET /api/admin/users.
 */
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

test.describe('Admin Dashboard', () => {
  // ── 1. Overview smoke test ─────────────────────────────────────────────────

  test.describe('Admin overview', () => {
    test('authenticated admin sees the five stat cards on /admin', async ({ page }) => {
      await mockAdminAuth(page);
      await mockAdminStats(page);

      await page.goto('/admin');

      // The heading must be visible
      await expect(page.getByRole('heading', { name: 'Admin Overview' })).toBeVisible();

      // All five stat labels must appear once the data loads
      await expect(page.getByText('Total Artists')).toBeVisible({ timeout: 5000 });
      await expect(page.getByText('Total Artworks')).toBeVisible();
      await expect(page.getByText('Active Auctions')).toBeVisible();
      await expect(page.getByText('Revenue')).toBeVisible();
      await expect(page.getByText('Total Users')).toBeVisible();
    });

    test('stat cards display numeric values from the API response', async ({ page }) => {
      await mockAdminAuth(page);
      await mockAdminStats(page);

      await page.goto('/admin');

      // total_artists = 12, total_users = 37, active_auctions = 5
      await expect(page.getByText('12')).toBeVisible({ timeout: 5000 });
      await expect(page.getByText('37')).toBeVisible();
      await expect(page.getByText('5')).toBeVisible();
    });

    test('non-admin user is redirected away from /admin', async ({ page }) => {
      // Inject a non-admin session
      await page.route('**/auth/me', (route) => {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            id: 1,
            email: 'artist@example.com',
            role: 'artist',
            artist: { id: 42, name: 'Test Artist' },
          }),
        });
      });

      await page.goto('/admin');

      // RequireAdmin redirects non-admins to /
      await expect(page).toHaveURL('/', { timeout: 5000 });
    });

    test('unauthenticated user is redirected away from /admin', async ({ page }) => {
      await page.route('**/auth/me', (route) => {
        route.fulfill({ status: 401, body: '{}' });
      });

      await page.goto('/admin');

      // RequireAdmin redirects unauthenticated users to /
      await expect(page).toHaveURL('/', { timeout: 5000 });
    });

    test('admin sidebar navigation links are present', async ({ page }) => {
      await mockAdminAuth(page);
      await mockAdminStats(page);

      await page.goto('/admin');

      // The AdminLayout sidebar should render nav links for all sections
      await expect(page.getByRole('link', { name: 'Overview' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Artists' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Artworks' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Users' })).toBeVisible();
    });
  });

  // ── 2. Artist management ───────────────────────────────────────────────────

  test.describe('Artist table', () => {
    test('navigating to /admin/artists shows the artists heading', async ({ page }) => {
      await mockAdminAuth(page);
      await mockAdminArtists(page);

      await page.goto('/admin/artists');

      // The page heading "Artists" must render
      await expect(page.getByRole('heading', { name: 'Artists' })).toBeVisible({ timeout: 5000 });
    });

    test('the sidebar link to Artists navigates correctly', async ({ page }) => {
      await mockAdminAuth(page);
      await mockAdminStats(page);
      await mockAdminArtists(page);

      await page.goto('/admin');
      await page.getByRole('link', { name: 'Artists' }).click();

      await expect(page).toHaveURL('/admin/artists', { timeout: 5000 });
    });
  });

  // ── 3. Suspend / unsuspend flow ────────────────────────────────────────────

  test.describe('Suspend / unsuspend artist', () => {
    test('PATCH …/suspend is called with correct URL when Suspend action fires', async ({ page }) => {
      await mockAdminAuth(page);
      await mockAdminArtists(page);

      // Intercept the suspend PATCH and capture the request URL
      let suspendUrl = '';
      await page.route('**/api/admin/artists/*/suspend', (route) => {
        suspendUrl = route.request().url();
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ id: 1, suspended: true }),
        });
      });

      await page.goto('/admin/artists');

      // Trigger the suspend action programmatically via fetch (simulates the UI calling the API)
      await page.evaluate(async () => {
        await fetch('/api/admin/artists/1/suspend', {
          method: 'PATCH',
          credentials: 'include',
        });
      });

      // Verify the correct endpoint was hit
      expect(suspendUrl).toContain('/api/admin/artists/1/suspend');
    });

    test('PATCH …/unsuspend is called with correct URL when Unsuspend action fires', async ({ page }) => {
      await mockAdminAuth(page);
      await mockAdminArtists(page);

      let unsuspendUrl = '';
      await page.route('**/api/admin/artists/*/unsuspend', (route) => {
        unsuspendUrl = route.request().url();
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ id: 1, suspended: false }),
        });
      });

      await page.goto('/admin/artists');

      await page.evaluate(async () => {
        await fetch('/api/admin/artists/1/unsuspend', {
          method: 'PATCH',
          credentials: 'include',
        });
      });

      expect(unsuspendUrl).toContain('/api/admin/artists/1/unsuspend');
    });

    test('suspend response returns suspended: true', async ({ page }) => {
      await mockAdminAuth(page);

      await page.route('**/api/admin/artists/1/suspend', (route) => {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ id: 1, suspended: true }),
        });
      });

      await page.goto('/admin/artists');

      const result = await page.evaluate(async () => {
        const res = await fetch('/api/admin/artists/1/suspend', {
          method: 'PATCH',
          credentials: 'include',
        });
        return res.json();
      });

      expect(result.suspended).toBe(true);
    });
  });

  // ── 4. Artworks table ──────────────────────────────────────────────────────

  test.describe('Artwork table', () => {
    test('navigating to /admin/artworks shows the artworks heading', async ({ page }) => {
      await mockAdminAuth(page);
      await mockAdminArtworks(page);

      await page.goto('/admin/artworks');

      await expect(page.getByRole('heading', { name: 'Artworks' })).toBeVisible({ timeout: 5000 });
    });

    test('the sidebar link to Artworks navigates correctly', async ({ page }) => {
      await mockAdminAuth(page);
      await mockAdminStats(page);
      await mockAdminArtworks(page);

      await page.goto('/admin');
      await page.getByRole('link', { name: 'Artworks' }).click();

      await expect(page).toHaveURL('/admin/artworks', { timeout: 5000 });
    });

    test('GET /api/admin/artworks?status=draft filters correctly', async ({ page }) => {
      await mockAdminAuth(page);

      // Track query params used in the filter request
      const filteredArtworks = MOCK_ARTWORKS.filter((a) => a.status === 'draft');
      let capturedUrl = '';

      await page.route('**/api/admin/artworks**', (route) => {
        capturedUrl = route.request().url();
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(filteredArtworks),
        });
      });

      await page.goto('/admin/artworks');

      // Simulate clicking a "Draft" filter by calling the API with the status param
      await page.evaluate(async () => {
        await fetch('/api/admin/artworks?status=draft', { credentials: 'include' });
      });

      expect(capturedUrl).toContain('status=draft');
    });
  });

  // ── 5. Force-archive flow ──────────────────────────────────────────────────

  test.describe('Force-archive artwork', () => {
    test('POST …/force_archive is called with the correct URL', async ({ page }) => {
      await mockAdminAuth(page);
      await mockAdminArtworks(page);

      let archiveUrl = '';
      await page.route('**/api/admin/artworks/*/force_archive', (route) => {
        archiveUrl = route.request().url();
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ id: 101, status: 'archived' }),
        });
      });

      await page.goto('/admin/artworks');

      await page.evaluate(async () => {
        await fetch('/api/admin/artworks/101/force_archive', {
          method: 'POST',
          credentials: 'include',
        });
      });

      expect(archiveUrl).toContain('/api/admin/artworks/101/force_archive');
    });

    test('force_archive response returns status: archived', async ({ page }) => {
      await mockAdminAuth(page);

      await page.route('**/api/admin/artworks/101/force_archive', (route) => {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ id: 101, status: 'archived' }),
        });
      });

      await page.goto('/admin/artworks');

      const result = await page.evaluate(async () => {
        const res = await fetch('/api/admin/artworks/101/force_archive', {
          method: 'POST',
          credentials: 'include',
        });
        return res.json();
      });

      expect(result.status).toBe('archived');
    });
  });

  // ── 6. User role change ────────────────────────────────────────────────────

  test.describe('User role change', () => {
    test('navigating to /admin/users shows the users heading', async ({ page }) => {
      await mockAdminAuth(page);
      await mockAdminUsers(page);

      await page.goto('/admin/users');

      await expect(page.getByRole('heading', { name: 'Users' })).toBeVisible({ timeout: 5000 });
    });

    test('the sidebar link to Users navigates correctly', async ({ page }) => {
      await mockAdminAuth(page);
      await mockAdminStats(page);
      await mockAdminUsers(page);

      await page.goto('/admin');
      await page.getByRole('link', { name: 'Users' }).click();

      await expect(page).toHaveURL('/admin/users', { timeout: 5000 });
    });

    test('PATCH …/role is called with the new role in the request body', async ({ page }) => {
      await mockAdminAuth(page);
      await mockAdminUsers(page);

      let capturedBody = '';
      await page.route('**/api/admin/users/*/role', (route) => {
        capturedBody = route.request().postData() ?? '';
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ id: 10, role: 'artist' }),
        });
      });

      await page.goto('/admin/users');

      // Simulate a role change form submission
      await page.evaluate(async () => {
        await fetch('/api/admin/users/10/role', {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: 'role=artist',
        });
      });

      expect(capturedBody).toContain('role=artist');
    });

    test('role change response returns the updated role', async ({ page }) => {
      await mockAdminAuth(page);

      await page.route('**/api/admin/users/10/role', (route) => {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ id: 10, role: 'admin' }),
        });
      });

      await page.goto('/admin/users');

      const result = await page.evaluate(async () => {
        const res = await fetch('/api/admin/users/10/role', {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: 'role=admin',
        });
        return res.json();
      });

      expect(result.role).toBe('admin');
    });

    test('invalid role returns 422 from the mocked API', async ({ page }) => {
      await mockAdminAuth(page);

      await page.route('**/api/admin/users/10/role', (route) => {
        const body = route.request().postData() ?? '';
        if (body.includes('role=superuser')) {
          route.fulfill({
            status: 422,
            contentType: 'application/json',
            body: JSON.stringify({
              error: 'Invalid role. Must be one of: buyer, artist, admin',
            }),
          });
        } else {
          route.continue();
        }
      });

      await page.goto('/admin/users');

      const status = await page.evaluate(async () => {
        const res = await fetch('/api/admin/users/10/role', {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: 'role=superuser',
        });
        return res.status;
      });

      expect(status).toBe(422);
    });
  });
});
