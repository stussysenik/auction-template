import { test, expect } from '@playwright/test';
import { DashboardPage } from '../pages/DashboardPage';

/**
 * Artist Dashboard E2E Tests
 *
 * Covers the authenticated artist-facing dashboard:
 *   1. Smoke — stat cards load on /dashboard
 *   2. Artwork creation — fill form → save as draft → appears in artwork list
 *   3. Publish flow — draft → click Publish → status becomes "listed"
 *   4. Archive flow — listed → click Archive → status becomes "archived"
 *   5. Profile edit — change bio → save → "Profile updated" confirmation
 *
 * Auth strategy: All dashboard routes sit behind RequireAuth, which calls
 * GET /auth/me. We intercept that endpoint with page.route() to inject a
 * fake authenticated artist session. Follow-up API calls (artworks, artists,
 * dashboard stats) are also mocked so the tests run without a live backend.
 */

// ── Shared mock data ──────────────────────────────────────────────────────────

const MOCK_ARTIST_ID = 42;

const MOCK_USER = {
  id: 1,
  email: 'test@example.com',
  role: 'artist',
  artist: { id: MOCK_ARTIST_ID, name: 'Test Artist' },
};

const MOCK_DASHBOARD = {
  active_listings_count: 3,
  ongoing_auctions_count: 1,
  total_revenue_cents: 250000,
  sales_history: [],
  sales_total: 7,
  sales_page: 1,
  sales_per_page: 5,
  pending_payouts: [],
};

const MOCK_ARTWORKS = [
  {
    id: 101,
    title: 'Ocean Dusk',
    status: 'draft',
    starting_price_cents: 50000,
    medium: 'oil',
    auction_mode: 'timed',
    artwork_images: [],
  },
  {
    id: 102,
    title: 'City Rain',
    status: 'listed',
    starting_price_cents: 75000,
    medium: 'acrylic',
    auction_mode: 'open_bidding',
    artwork_images: [],
  },
];

const MOCK_ARTIST_PROFILE = {
  id: MOCK_ARTIST_ID,
  name: 'Test Artist',
  bio: 'Original bio text.',
  nationality: 'US',
  profile_image_url: null,
  stripe_connect_status: null,
};

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Intercepts /auth/me with a valid artist session so RequireAuth passes.
 */
async function mockAuth(dashboard: DashboardPage, page: import('@playwright/test').Page) {
  await dashboard.injectAuthSession(page, MOCK_ARTIST_ID);
}

/**
 * Mocks the dashboard overview stats endpoint.
 */
async function mockDashboardStats(page: import('@playwright/test').Page) {
  await page.route('**/api/dashboard', (route) => {
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_DASHBOARD),
    });
  });
}

/**
 * Mocks GET /api/artworks with the shared artwork list.
 * `overrides` can replace individual artworks by id for targeted tests.
 */
async function mockArtworkList(
  page: import('@playwright/test').Page,
  overrides: typeof MOCK_ARTWORKS = MOCK_ARTWORKS
) {
  await page.route(`**/api/artworks**`, (route) => {
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(overrides),
    });
  });
}

/**
 * Mocks the artist profile endpoint.
 */
async function mockArtistProfile(page: import('@playwright/test').Page) {
  await page.route(`**/api/artists/${MOCK_ARTIST_ID}`, (route) => {
    if (route.request().method() === 'GET') {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_ARTIST_PROFILE),
      });
    } else {
      route.continue();
    }
  });
}

// ── Test suite ────────────────────────────────────────────────────────────────

test.describe('Artist Dashboard', () => {
  // ── 1. Dashboard smoke test ────────────────────────────────────────────────

  test.describe('Overview smoke test', () => {
    test('authenticated artist sees the four stat cards', async ({ page }) => {
      const dashboard = new DashboardPage(page);
      await mockAuth(dashboard, page);
      await mockDashboardStats(page);

      await dashboard.gotoOverview();

      // The stats section should be present
      await expect(dashboard.statsSection).toBeVisible();

      // Each of the four stat labels should appear in the overview
      await expect(page.getByText('Active Listings')).toBeVisible();
      await expect(page.getByText('Ongoing Auctions')).toBeVisible();
      await expect(page.getByText('Revenue')).toBeVisible();
      await expect(page.getByText('Sales')).toBeVisible();
    });

    test('stat cards render values after API resolves', async ({ page }) => {
      const dashboard = new DashboardPage(page);
      await mockAuth(dashboard, page);
      await mockDashboardStats(page);

      await dashboard.gotoOverview();

      // Wait for skeletons to clear — "3" comes from active_listings_count
      await expect(page.getByText('3').first()).toBeVisible({ timeout: 5000 });
    });

    test('unauthenticated user is redirected away from /dashboard', async ({ page }) => {
      // No auth mock — /auth/me will fail, RequireAuth redirects to /
      await page.route('**/auth/me', (route) => {
        route.fulfill({ status: 401, body: '{}' });
      });

      await page.goto('/dashboard');

      // Should land on the gallery (/) instead
      await expect(page).toHaveURL('/');
    });
  });

  // ── 2. Artwork creation flow ──────────────────────────────────────────────

  test.describe('Artwork creation', () => {
    test('create form renders required fields', async ({ page }) => {
      const dashboard = new DashboardPage(page);
      await mockAuth(dashboard, page);

      await dashboard.gotoNewArtwork();

      await expect(dashboard.createForm).toBeVisible();
      await expect(dashboard.titleInput).toBeVisible();
      await expect(dashboard.mediumSelect).toBeVisible();
      await expect(dashboard.yearInput).toBeVisible();
      await expect(dashboard.priceInput).toBeVisible();
      await expect(dashboard.submitDraftBtn).toBeVisible();
    });

    test('submitting the form saves a new draft and redirects to artwork list', async ({ page }) => {
      const dashboard = new DashboardPage(page);
      await mockAuth(dashboard, page);

      // Mock the POST endpoint — return a created artwork
      await page.route('**/api/artworks', (route) => {
        if (route.request().method() === 'POST') {
          route.fulfill({
            status: 201,
            contentType: 'application/json',
            body: JSON.stringify({
              id: 200,
              title: 'New Test Artwork',
              status: 'draft',
              starting_price_cents: 100000,
              medium: 'oil',
              auction_mode: 'timed',
              artwork_images: [],
            }),
          });
        } else {
          route.continue();
        }
      });

      // Mock the artwork list used after redirect
      await mockArtworkList(page, [
        ...MOCK_ARTWORKS,
        {
          id: 200,
          title: 'New Test Artwork',
          status: 'draft',
          starting_price_cents: 100000,
          medium: 'oil',
          auction_mode: 'timed',
          artwork_images: [],
        },
      ]);

      await dashboard.gotoNewArtwork();
      await expect(dashboard.createForm).toBeVisible();

      // Fill in all required fields
      await dashboard.titleInput.fill('New Test Artwork');
      await dashboard.mediumSelect.selectOption('oil');
      await dashboard.yearInput.fill('2024');
      await dashboard.widthInput.fill('80');
      await dashboard.heightInput.fill('60');
      await dashboard.priceInput.fill('1000');
      await dashboard.imageUrlInput.fill('https://example.com/artwork.jpg');
      // Timed mode is the default — duration is required
      await dashboard.durationInput.fill('60');

      await dashboard.submitDraftBtn.click();

      // After successful POST, navigate redirects to /dashboard/artworks
      await expect(page).toHaveURL('/dashboard/artworks', { timeout: 5000 });

      // The new artwork should appear in the list
      await expect(dashboard.artworkRowByTitle('New Test Artwork')).toBeVisible();
    });

    test('validation errors appear when required fields are empty', async ({ page }) => {
      const dashboard = new DashboardPage(page);
      await mockAuth(dashboard, page);

      await dashboard.gotoNewArtwork();
      await expect(dashboard.createForm).toBeVisible();

      // Submit with nothing filled in
      await dashboard.submitDraftBtn.click();

      // First error is on the title field
      await expect(page.locator('[role="alert"]').first()).toBeVisible();
      await expect(page.locator('[role="alert"]').first()).toContainText('required');
    });
  });

  // ── 3. Publish flow ───────────────────────────────────────────────────────

  test.describe('Publish flow', () => {
    test('clicking Publish on a draft artwork changes status to listed', async ({ page }) => {
      const dashboard = new DashboardPage(page);
      await mockAuth(dashboard, page);

      // Pre-load: Ocean Dusk is draft
      await mockArtworkList(page);

      // Mock the publish endpoint
      await page.route(`**/api/artworks/101/publish`, (route) => {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ id: 101, status: 'listed' }),
        });
      });

      await dashboard.gotoArtworks();
      await expect(dashboard.artworkList).toBeVisible();

      const draftRow = dashboard.artworkRowByTitle('Ocean Dusk');
      await expect(draftRow).toBeVisible();

      // Status should be "draft" before publish
      const statusBefore = await dashboard.getArtworkStatus(draftRow);
      expect(statusBefore?.trim()).toBe('draft');

      // Click Publish
      await dashboard.publishArtwork(draftRow);

      // Status should update to "listed" in the UI (optimistic update via onStatusChange)
      await expect(draftRow.locator('span').filter({ hasText: 'listed' })).toBeVisible({
        timeout: 5000,
      });

      // The Publish button should disappear (only shown for draft artworks)
      await expect(draftRow.getByRole('button', { name: /Publish/ })).not.toBeVisible();
    });
  });

  // ── 4. Archive flow ───────────────────────────────────────────────────────

  test.describe('Archive flow', () => {
    test('clicking Archive on a listed artwork changes status to archived', async ({ page }) => {
      const dashboard = new DashboardPage(page);
      await mockAuth(dashboard, page);

      // Pre-load: City Rain is listed
      await mockArtworkList(page);

      // Mock the archive endpoint
      await page.route(`**/api/artworks/102/archive`, (route) => {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ id: 102, status: 'archived' }),
        });
      });

      await dashboard.gotoArtworks();
      await expect(dashboard.artworkList).toBeVisible();

      const listedRow = dashboard.artworkRowByTitle('City Rain');
      await expect(listedRow).toBeVisible();

      // Status should be "listed" before archiving
      const statusBefore = await dashboard.getArtworkStatus(listedRow);
      expect(statusBefore?.trim()).toBe('listed');

      // Click Archive
      await dashboard.archiveArtwork(listedRow);

      // Status should update to "archived" in the UI
      await expect(listedRow.locator('span').filter({ hasText: 'archived' })).toBeVisible({
        timeout: 5000,
      });

      // The Archive button should disappear (only shown for listed artworks)
      await expect(listedRow.getByRole('button', { name: /Archive/ })).not.toBeVisible();
    });
  });

  // ── 5. Profile edit flow ──────────────────────────────────────────────────

  test.describe('Profile edit flow', () => {
    test('artist can update their bio and sees a success confirmation', async ({ page }) => {
      const dashboard = new DashboardPage(page);
      await mockAuth(dashboard, page);
      await mockArtistProfile(page);

      // Mock the PATCH endpoint
      await page.route(`**/api/artists/${MOCK_ARTIST_ID}`, (route) => {
        if (route.request().method() === 'PATCH') {
          route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              ...MOCK_ARTIST_PROFILE,
              bio: 'Updated bio content.',
            }),
          });
        } else {
          route.continue();
        }
      });

      await dashboard.gotoProfile();
      await expect(dashboard.profileForm).toBeVisible({ timeout: 5000 });

      // Clear the bio field and type new content
      await dashboard.bioTextarea.clear();
      await dashboard.bioTextarea.fill('Updated bio content.');

      // Submit the form
      await dashboard.saveProfileBtn.click();

      // Success banner should appear with "Profile updated"
      await expect(dashboard.profileSuccessBanner).toBeVisible({ timeout: 5000 });
      await expect(dashboard.profileSuccessBanner).toContainText('Profile updated');
    });

    test('profile form requires a non-empty name', async ({ page }) => {
      const dashboard = new DashboardPage(page);
      await mockAuth(dashboard, page);
      await mockArtistProfile(page);

      await dashboard.gotoProfile();
      await expect(dashboard.profileForm).toBeVisible({ timeout: 5000 });

      // Clear the name field and try to save
      await page.locator('#name').clear();
      await dashboard.saveProfileBtn.click();

      // Name validation error should appear
      await expect(page.locator('[role="alert"]')).toBeVisible();
      await expect(page.locator('[role="alert"]')).toContainText('required');
    });

    test('profile page renders heading and form fields', async ({ page }) => {
      const dashboard = new DashboardPage(page);
      await mockAuth(dashboard, page);
      await mockArtistProfile(page);

      await dashboard.gotoProfile();

      await expect(page.getByRole('heading', { name: 'Profile' })).toBeVisible();
      await expect(dashboard.bioTextarea).toBeVisible();
      await expect(dashboard.saveProfileBtn).toBeVisible();
    });
  });
});
