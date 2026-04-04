import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Page Object for the main gallery / homepage.
 *
 * The gallery displays a grid of artwork cards. Each card uses
 * `data-testid="artwork-card"` so Playwright can locate them
 * without coupling to CSS class names or DOM structure.
 */
export class GalleryPage extends BasePage {
  readonly artworkCards: Locator;
  readonly emptyMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.artworkCards = page.locator('[data-testid="artwork-card"]');
    this.emptyMessage = page.locator('[data-testid="empty-gallery"]');
  }

  async goto() {
    await this.navigate('/');
  }

  async getCardCount() {
    return this.artworkCards.count();
  }

  async clickCard(index: number) {
    await this.artworkCards.nth(index).click();
  }
}
