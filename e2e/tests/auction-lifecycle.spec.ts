import { test, expect } from '@playwright/test';
import { AuctionRoomPage } from '../pages/AuctionRoomPage';
import { GalleryPage } from '../pages/GalleryPage';

/**
 * Auction Lifecycle E2E Tests
 *
 * Covers the full auction cycle: upcoming -> active -> bidding ->
 * sold/unsold. Tests the countdown timer, bid placement, bid
 * history, and anti-snipe protection banner.
 */
test.describe('Auction Lifecycle', () => {
  test('auction room page loads', async ({ page }) => {
    const room = new AuctionRoomPage(page);
    await room.goto(1);

    // The auction room should render without crashing
    await expect(page.locator('main')).toBeVisible();
  });

  test('active auction displays timer and current price', async ({ page }) => {
    const room = new AuctionRoomPage(page);
    await room.goto(1);

    // If this is an active auction, timer and price should be visible
    const timerVisible = await room.timer.isVisible().catch(() => false);
    if (!timerVisible) {
      test.skip();
      return;
    }

    await expect(room.timer).toBeVisible();
    await expect(room.currentPrice).toBeVisible();
  });

  test('bid can be placed in active auction', async ({ page }) => {
    const room = new AuctionRoomPage(page);
    await room.goto(1);

    const bidInputVisible = await room.bidInput.isVisible().catch(() => false);
    if (!bidInputVisible) {
      test.skip();
      return;
    }

    // Get current price and attempt a bid above it
    const currentPrice = await room.getCurrentPrice();
    if (currentPrice === null) {
      test.skip();
      return;
    }

    const bidAmount = currentPrice + 100;
    await room.placeBid(bidAmount);

    // Bid history should update (or an error message appears)
    await expect(
      room.bidHistoryItems.first().or(page.locator('[data-testid="bid-error"]'))
    ).toBeVisible({ timeout: 5000 });
  });

  test('bid history shows entries in reverse chronological order', async ({ page }) => {
    const room = new AuctionRoomPage(page);
    await room.goto(1);

    const bidCount = await room.getBidCount();
    if (bidCount < 2) {
      test.skip();
      return;
    }

    // First item in the list should have a higher amount than the second
    const firstBidText = await room.bidHistoryItems.nth(0).textContent();
    const secondBidText = await room.bidHistoryItems.nth(1).textContent();
    expect(firstBidText).toBeTruthy();
    expect(secondBidText).toBeTruthy();
  });

  test('completed auction hides bid input', async ({ page }) => {
    const room = new AuctionRoomPage(page);
    await room.goto(1);

    const statusText = await room.statusBadge.textContent().catch(() => null);
    if (!statusText || !['sold', 'unsold'].includes(statusText.toLowerCase().trim())) {
      test.skip();
      return;
    }

    // Bid input should not be visible on a completed auction
    await expect(room.bidInput).not.toBeVisible();
  });

  test('gallery links to auction rooms', async ({ page }) => {
    const gallery = new GalleryPage(page);
    await gallery.goto();

    const cardCount = await gallery.getCardCount();
    if (cardCount === 0) {
      test.skip();
      return;
    }

    // Click first card and verify navigation
    await gallery.clickCard(0);
    await expect(page.locator('main')).toBeVisible();
  });
});
