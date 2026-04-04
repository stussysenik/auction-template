import { Page } from '@playwright/test';

/**
 * Base class for all Page Object Model (POM) pages.
 *
 * Every page in the auction platform should extend this class
 * to inherit common navigation and utility helpers.
 *
 * @example
 * ```ts
 * import { BasePage } from './BasePage';
 *
 * export class AuctionPage extends BasePage {
 *   async bidOnItem(amount: number) {
 *     await this.page.fill('[data-testid="bid-input"]', String(amount));
 *     await this.page.click('[data-testid="place-bid"]');
 *   }
 * }
 * ```
 */
export class BasePage {
  constructor(protected page: Page) {}

  async navigate(path: string) {
    await this.page.goto(path);
  }
}
