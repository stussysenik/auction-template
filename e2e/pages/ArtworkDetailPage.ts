import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Page Object for the artwork detail view.
 *
 * Shows a single artwork with its image, metadata, color palette,
 * and — when an auction is active — a bid section where buyers
 * can place bids in real time.
 */
export class ArtworkDetailPage extends BasePage {
  readonly artworkImage: Locator;
  readonly artworkTitle: Locator;
  readonly artistName: Locator;
  readonly currentPrice: Locator;
  readonly bidInput: Locator;
  readonly placeBidButton: Locator;
  readonly bidHistory: Locator;
  readonly colorPalette: Locator;
  readonly statusBadge: Locator;

  constructor(page: Page) {
    super(page);
    this.artworkImage = page.locator('[data-testid="artwork-image"]');
    this.artworkTitle = page.locator('[data-testid="artwork-title"]');
    this.artistName = page.locator('[data-testid="artist-name"]');
    this.currentPrice = page.locator('[data-testid="current-price"]');
    this.bidInput = page.locator('[data-testid="bid-input"]');
    this.placeBidButton = page.locator('[data-testid="place-bid"]');
    this.bidHistory = page.locator('[data-testid="bid-history"]');
    this.colorPalette = page.locator('[data-testid="color-palette"]');
    this.statusBadge = page.locator('[data-testid="status-badge"]');
  }

  async goto(artworkId: number) {
    await this.navigate(`/artworks/${artworkId}`);
  }

  async placeBid(amount: number) {
    await this.bidInput.fill(String(amount));
    await this.placeBidButton.click();
  }

  async getCurrentPrice() {
    const text = await this.currentPrice.textContent();
    return text ? parseFloat(text.replace(/[$,]/g, '')) : null;
  }

  async getBidHistoryCount() {
    return this.bidHistory.locator('li').count();
  }
}
