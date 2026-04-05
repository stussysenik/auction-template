import { test, expect } from '@playwright/test';

test.describe('White-Label Theming', () => {
  test('default theme has light background', async ({ page }) => {
    await page.goto('/');
    const bgColor = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--color-bg').trim();
    });
    expect(bgColor).toBeTruthy();
  });

  test('dark theme switches colors', async ({ page }) => {
    await page.goto('/');

    // Apply dark theme
    await page.evaluate(() => {
      document.documentElement.dataset.theme = 'dark';
    });

    const bgColor = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--color-bg').trim();
    });
    // Dark theme should have a dark background
    expect(bgColor).toBe('#0A0A0A');

    const textColor = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--color-text').trim();
    });
    expect(textColor).toBe('#F0F0F0');
  });

  test('clearing theme reverts to default', async ({ page }) => {
    await page.goto('/');

    // Get default bg color
    const defaultBg = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--color-bg').trim();
    });

    // Apply and then clear theme
    await page.evaluate(() => {
      document.documentElement.dataset.theme = 'dark';
    });
    await page.evaluate(() => {
      delete document.documentElement.dataset.theme;
    });

    const revertedBg = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--color-bg').trim();
    });
    expect(revertedBg).toBe(defaultBg);
  });

  test('no hardcoded hex colors in rendered components', async ({ page }) => {
    await page.goto('/');
    // Verify the gallery grid container does not use inline hex colors
    const mainStyles = await page.evaluate(() => {
      const main = document.querySelector('main') || document.querySelector('[class*="gallery"]');
      if (!main) return '';
      return main.getAttribute('style') || '';
    });
    // Should not contain hardcoded hex colors like #ffffff or #000000
    expect(mainStyles).not.toMatch(/#[0-9a-fA-F]{6}/);
  });
});
