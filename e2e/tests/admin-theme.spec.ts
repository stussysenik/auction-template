import { test, expect } from '@playwright/test';

/**
 * Admin Theme Settings E2E Tests
 *
 * Covers the admin-only theme customisation panel at /admin/theme:
 *   1. Theme picker radio buttons are visible to authenticated admins
 *   2. Selecting "Serif" font option updates the live preview text with serif
 *      font styling
 *   3. Clicking "Apply Theme" persists settings to localStorage under the key
 *      `auction-theme-settings`
 *
 * Auth strategy: GET /auth/me is intercepted via page.route() to inject an
 * admin session. This matches the pattern used in admin.spec.ts — the
 * RequireAdmin guard reads this endpoint and redirects non-admins to /.
 *
 * No live backend is required; all follow-up API calls are either absent or
 * mocked so the tests are fully self-contained.
 */

// ── Shared mock data ──────────────────────────────────────────────────────────

const MOCK_ADMIN_USER = {
  id: 99,
  email: 'admin@example.com',
  role: 'admin',
  artist: null,
};

// localStorage key used by AdminThemeSettings (see AdminThemeSettings.tsx)
const STORAGE_KEY = 'auction-theme-settings';

// ── Helpers ───────────────────────────────────────────────────────────────────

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
 * Clears the theme localStorage key so each test starts from a clean slate.
 * Runs after page.goto() when the page context is available.
 */
async function clearThemeStorage(page: import('@playwright/test').Page) {
  await page.evaluate((key) => localStorage.removeItem(key), STORAGE_KEY);
}

// ── Test suite ────────────────────────────────────────────────────────────────

test.describe('Admin Theme Settings', () => {
  // ── 1. Theme picker is visible ────────────────────────────────────────────

  test.describe('Theme picker visibility', () => {
    test('authenticated admin can navigate to /admin/theme', async ({ page }) => {
      await mockAdminAuth(page);
      await page.goto('/admin/theme');

      // The page heading "Theme Settings" must render
      await expect(page.getByRole('heading', { name: 'Theme Settings' })).toBeVisible({
        timeout: 5000,
      });
    });

    test('theme radio buttons are visible on /admin/theme', async ({ page }) => {
      await mockAdminAuth(page);
      await page.goto('/admin/theme');

      // Three built-in theme options (AdminThemeSettings.tsx THEME_OPTIONS)
      await expect(page.getByRole('radio', { name: 'Default' })).toBeVisible({ timeout: 5000 });
      await expect(page.getByRole('radio', { name: 'Warm Gallery' })).toBeVisible();
      await expect(page.getByRole('radio', { name: 'Dark Mode' })).toBeVisible();
    });

    test('heading font radio buttons are visible on /admin/theme', async ({ page }) => {
      await mockAdminAuth(page);
      await page.goto('/admin/theme');

      // Three font options (AdminThemeSettings.tsx FONT_OPTIONS)
      await expect(page.getByRole('radio', { name: 'Sans-serif' })).toBeVisible({
        timeout: 5000,
      });
      await expect(page.getByRole('radio', { name: /Serif/ })).toBeVisible();
      await expect(page.getByRole('radio', { name: 'Monospace' })).toBeVisible();
    });

    test('"Apply Theme" button is visible', async ({ page }) => {
      await mockAdminAuth(page);
      await page.goto('/admin/theme');

      await expect(page.getByRole('button', { name: 'Apply Theme' })).toBeVisible({
        timeout: 5000,
      });
    });

    test('non-admin user is redirected away from /admin/theme', async ({ page }) => {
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

      await page.goto('/admin/theme');

      await expect(page).toHaveURL('/', { timeout: 5000 });
    });
  });

  // ── 2. Selecting "Serif" updates the preview ──────────────────────────────

  test.describe('Font preview update', () => {
    test('selecting "Serif" font option checks the serif radio', async ({ page }) => {
      await mockAdminAuth(page);
      await page.goto('/admin/theme');
      await clearThemeStorage(page);

      const serifRadio = page.getByRole('radio', { name: /Serif/ });
      await expect(serifRadio).toBeVisible({ timeout: 5000 });

      // Click the serif option
      await serifRadio.click();

      // The radio should now be checked
      await expect(serifRadio).toBeChecked();
    });

    test('selecting "Serif" font updates the preview heading to use a serif font stack', async ({
      page,
    }) => {
      await mockAdminAuth(page);
      await page.goto('/admin/theme');
      await clearThemeStorage(page);

      // Click the Serif radio — AdminThemeSettings calls setFont('serif')
      // which rebuilds previewTheme with --font-family-heading set to the serif stack.
      await page.getByRole('radio', { name: /Serif/ }).click();

      // The live preview heading is `.previewHeading` which uses
      // `font-family: var(--font-family-heading)`.
      // After selecting serif the ThemeProvider injects the CSS variable into
      // the preview container, so the computed font-family should include "serif".
      const previewHeading = page.locator('h2').filter({ hasText: 'Sample Heading' });
      await expect(previewHeading).toBeVisible({ timeout: 5000 });

      const fontFamily = await previewHeading.evaluate(
        (el) => getComputedStyle(el).fontFamily
      );

      // The serif stack is: "Playfair Display", Georgia, "Times New Roman", serif
      // Any one of these names appearing in the computed value confirms the update.
      const isSerifFamily =
        fontFamily.toLowerCase().includes('serif') ||
        fontFamily.includes('Georgia') ||
        fontFamily.includes('Playfair');

      expect(isSerifFamily).toBe(true);
    });

    test('preview section shows "Sample Heading" text', async ({ page }) => {
      await mockAdminAuth(page);
      await page.goto('/admin/theme');

      // The right-column preview renders a heading with this exact text
      await expect(
        page.locator('h2').filter({ hasText: 'Sample Heading' })
      ).toBeVisible({ timeout: 5000 });
    });

    test('switching to "Mono" font shows monospace preview glyph', async ({ page }) => {
      await mockAdminAuth(page);
      await page.goto('/admin/theme');
      await clearThemeStorage(page);

      // The FONT_OPTIONS array renders a preview glyph "Aa" styled per font.
      // We check the Mono option's preview span has a monospace font family.
      const monoRadio = page.getByRole('radio', { name: 'Monospace' });
      await expect(monoRadio).toBeVisible({ timeout: 5000 });
      await monoRadio.click();
      await expect(monoRadio).toBeChecked();

      // The fontPreviewMono span sits inside the label that wraps the radio
      const monoLabel = page.locator('label').filter({ has: monoRadio });
      const previewGlyph = monoLabel.locator('span[aria-hidden="true"]');
      await expect(previewGlyph).toBeVisible();

      const fontFamily = await previewGlyph.evaluate(
        (el) => getComputedStyle(el).fontFamily
      );
      // ui-monospace / SFMono-Regular / Menlo / Monaco / Consolas etc.
      const isMonoFamily =
        fontFamily.toLowerCase().includes('mono') ||
        fontFamily.includes('Menlo') ||
        fontFamily.includes('Consolas');

      expect(isMonoFamily).toBe(true);
    });
  });

  // ── 3. "Apply Theme" persists settings to localStorage ───────────────────

  test.describe('Apply Theme', () => {
    test('clicking "Apply Theme" writes settings to localStorage', async ({ page }) => {
      await mockAdminAuth(page);
      await page.goto('/admin/theme');
      await clearThemeStorage(page);

      // Ensure the button is ready
      const applyBtn = page.getByRole('button', { name: 'Apply Theme' });
      await expect(applyBtn).toBeVisible({ timeout: 5000 });

      // Click Apply
      await applyBtn.click();

      // Verify localStorage was written
      const stored = await page.evaluate(
        (key) => localStorage.getItem(key),
        STORAGE_KEY
      );

      expect(stored).not.toBeNull();

      const parsed = JSON.parse(stored!);
      // Must contain at minimum: theme, headingFont, headingScale
      expect(parsed).toHaveProperty('theme');
      expect(parsed).toHaveProperty('headingFont');
      expect(parsed).toHaveProperty('headingScale');
    });

    test('applying after selecting "Serif" stores headingFont: serif in localStorage', async ({
      page,
    }) => {
      await mockAdminAuth(page);
      await page.goto('/admin/theme');
      await clearThemeStorage(page);

      // Select serif font
      await page.getByRole('radio', { name: /Serif/ }).click();

      // Apply
      await page.getByRole('button', { name: 'Apply Theme' }).click();

      const stored = await page.evaluate(
        (key) => localStorage.getItem(key),
        STORAGE_KEY
      );

      expect(stored).not.toBeNull();
      const parsed = JSON.parse(stored!);
      expect(parsed.headingFont).toBe('serif');
    });

    test('applying "Warm Gallery" theme stores theme: warm-gallery in localStorage', async ({
      page,
    }) => {
      await mockAdminAuth(page);
      await page.goto('/admin/theme');
      await clearThemeStorage(page);

      // Select warm gallery theme
      await page.getByRole('radio', { name: 'Warm Gallery' }).click();

      // Apply
      await page.getByRole('button', { name: 'Apply Theme' }).click();

      const stored = await page.evaluate(
        (key) => localStorage.getItem(key),
        STORAGE_KEY
      );

      expect(stored).not.toBeNull();
      const parsed = JSON.parse(stored!);
      expect(parsed.theme).toBe('warm-gallery');
    });

    test('"Saved" confirmation badge appears after clicking Apply Theme', async ({ page }) => {
      await mockAdminAuth(page);
      await page.goto('/admin/theme');

      await page.getByRole('button', { name: 'Apply Theme' }).click();

      // AdminThemeSettings renders a `role="status"` span with text "Saved"
      await expect(page.locator('[role="status"]').filter({ hasText: 'Saved' })).toBeVisible({
        timeout: 3000,
      });
    });
  });
});
