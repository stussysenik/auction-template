import { test, expect } from '@playwright/test';

/**
 * Login Page E2E Tests
 *
 * Covers the magic-link login page at /login:
 *   1. Email form renders with input and submit button
 *   2. Submitting an invalid email shows an error message
 *   3. DEV bypass button exists in the dev environment
 *
 * No live backend is required — form validation is client-side and
 * the API call is intercepted or skipped for these tests.
 */

test.describe('Login Page', () => {
  // ── 1. Email form renders ─────────────────────────────────────────────────

  test('navigating to /login renders the email input form', async ({ page }) => {
    // Mock /auth/me to return 401 so the login page doesn't redirect
    await page.route('**/auth/me', (route) => {
      route.fulfill({ status: 401, body: '{}' });
    });

    await page.goto('/login');

    // The heading "Sign in" must be visible
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible({ timeout: 5000 });

    // Email input must be visible
    const emailInput = page.locator('input[type="email"]');
    await expect(emailInput).toBeVisible();

    // Submit button must be visible
    await expect(page.getByRole('button', { name: 'Send Magic Link' })).toBeVisible();
  });

  // ── 2. Invalid email error ────────────────────────────────────────────────

  test('submitting an invalid email shows an error message', async ({ page }) => {
    await page.route('**/auth/me', (route) => {
      route.fulfill({ status: 401, body: '{}' });
    });

    await page.goto('/login');

    const emailInput = page.locator('input[type="email"]');
    await expect(emailInput).toBeVisible({ timeout: 5000 });

    // Type an invalid email
    await emailInput.fill('not-an-email');

    // Mock the login API endpoint to prevent actual network calls
    await page.route('**/auth/magic_link', (route) => {
      route.fulfill({ status: 422, body: JSON.stringify({ error: 'Invalid email' }) });
    });

    // Submit the form
    await page.getByRole('button', { name: 'Send Magic Link' }).click();

    // An error message should appear (client-side validation rejects malformed email)
    const errorText = page.locator('p').filter({ hasText: /valid email|went wrong/ });
    await expect(errorText).toBeVisible({ timeout: 5000 });
  });

  // ── 3. DEV bypass button ──────────────────────────────────────────────────

  test('DEV bypass button is present in development mode', async ({ page }) => {
    await page.route('**/auth/me', (route) => {
      route.fulfill({ status: 401, body: '{}' });
    });

    await page.goto('/login');

    // Wait for the page to load
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible({ timeout: 5000 });

    // The DEV bypass button should be visible in development mode
    // (Vite dev server sets import.meta.env.DEV = true)
    const devButton = page.getByRole('button', { name: /DEV.*Skip Login/ });
    await expect(devButton).toBeVisible();
  });

  // ── 4. Subtext and form structure ─────────────────────────────────────────

  test('login page shows the magic link explanation text', async ({ page }) => {
    await page.route('**/auth/me', (route) => {
      route.fulfill({ status: 401, body: '{}' });
    });

    await page.goto('/login');

    await expect(page.getByText('magic link')).toBeVisible({ timeout: 5000 });
  });
});
