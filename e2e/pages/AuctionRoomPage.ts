import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Page Object for the live auction room.
 *
 * The auction room is the real-time bidding interface with a
 * countdown timer, bid input, anti-snipe indicator, and a
 * scrolling bid history feed.
 */
export class AuctionRoomPage extends BasePage {
  readonly timer: Locator;
  readonly currentPrice: Locator;
  readonly bidInput: Locator;
  readonly placeBidButton: Locator;
  readonly bidHistoryList: Locator;
  readonly bidHistoryItems: Locator;
  readonly antiSnipeBanner: Locator;
  readonly statusBadge: Locator;
  readonly artworkTitle: Locator;

  constructor(page: Page) {
    super(page);
    this.timer = page.locator('[data-testid="auction-timer"]');
    this.currentPrice = page.locator('[data-testid="current-price"]');
    this.bidInput = page.locator('[data-testid="bid-input"]');
    this.placeBidButton = page.locator('[data-testid="place-bid"]');
    this.bidHistoryList = page.locator('[data-testid="bid-history"]');
    this.bidHistoryItems = page.locator('[data-testid="bid-history"] li');
    this.antiSnipeBanner = page.locator('[data-testid="anti-snipe-banner"]');
    this.statusBadge = page.locator('[data-testid="status-badge"]');
    this.artworkTitle = page.locator('[data-testid="artwork-title"]');
  }

  async goto(auctionId: number) {
    await this.navigate(`/auctions/${auctionId}`);
  }

  async placeBid(amount: number) {
    await this.bidInput.fill(String(amount));
    await this.placeBidButton.click();
  }

  async getTimerText() {
    return this.timer.textContent();
  }

  async getCurrentPrice() {
    const text = await this.currentPrice.textContent();
    return text ? parseFloat(text.replace(/[$,]/g, '')) : null;
  }

  async getBidCount() {
    return this.bidHistoryItems.count();
  }

  async isAntiSnipeActive() {
    return this.antiSnipeBanner.isVisible();
  }
}
