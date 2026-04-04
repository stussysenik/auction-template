import { test as base } from '@playwright/test';
import { BasePage } from '../pages/BasePage';

/**
 * Custom test fixtures for the auction platform.
 *
 * Extend this file to add shared setup (authenticated users,
 * seeded auction data, etc.) that tests can consume via
 * destructuring in their test signature.
 *
 * @example
 * ```ts
 * import { test, expect } from '../fixtures';
 *
 * test('homepage shows auctions', async ({ basePage }) => {
 *   await basePage.navigate('/');
 * });
 * ```
 */
export const test = base.extend<{ basePage: BasePage }>({
  basePage: async ({ page }, use) => {
    const basePage = new BasePage(page);
    await use(basePage);
  },
});

export { expect } from '@playwright/test';
