import { test, expect } from '@playwright/test';

test.describe('Navigation', () => {
  test('navigation bar is visible on homepage', async ({ page }) => {
    await page.goto('/');
    const nav = page.locator('nav');
    await expect(nav).toBeVisible();
  });

  test('logo text displays AUCTION', async ({ page }) => {
    await page.goto('/');
    const logo = page.locator('nav a').first();
    await expect(logo).toContainText('AUCTION');
  });

  test('gallery link navigates to home', async ({ page }) => {
    await page.goto('/artists/test');
    const galleryLink = page.locator('nav').getByText('Gallery');
    await galleryLink.click();
    await expect(page).toHaveURL('/');
  });

  test('navigation persists across route changes', async ({ page }) => {
    await page.goto('/');
    const nav = page.locator('nav');
    await expect(nav).toBeVisible();

    // Navigate to a different page
    await page.goto('/artworks/1');
    await expect(nav).toBeVisible();
  });
});
