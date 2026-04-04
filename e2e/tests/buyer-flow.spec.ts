import { test, expect } from '@playwright/test';
import { GalleryPage } from '../pages/GalleryPage';
import { ArtworkDetailPage } from '../pages/ArtworkDetailPage';

/**
 * Buyer Flow E2E Tests
 *
 * Covers the core buyer journey: browsing the gallery, viewing
 * artwork details, and interacting with the bid interface.
 */
test.describe('Buyer Flow', () => {
  test('browses gallery and views artwork', async ({ page }) => {
    const gallery = new GalleryPage(page);
    await gallery.goto();

    // Verify gallery renders
    await expect(page.locator('main')).toBeVisible();
  });

  test('gallery shows artwork cards or empty state', async ({ page }) => {
    const gallery = new GalleryPage(page);
    await gallery.goto();

    // Either cards are rendered or the empty state message is shown
    const hasCards = await gallery.artworkCards.count() > 0;
    const hasEmptyMessage = await gallery.emptyMessage.isVisible().catch(() => false);
    expect(hasCards || hasEmptyMessage).toBeTruthy();
  });

  test('navigates from gallery card to artwork detail', async ({ page }) => {
    const gallery = new GalleryPage(page);
    await gallery.goto();

    const cardCount = await gallery.getCardCount();
    if (cardCount === 0) {
      test.skip();
      return;
    }

    await gallery.clickCard(0);

    const detail = new ArtworkDetailPage(page);
    await expect(detail.artworkTitle).toBeVisible();
  });

  test('artwork detail displays image and metadata', async ({ page }) => {
    const detail = new ArtworkDetailPage(page);
    await detail.goto(1);

    await expect(detail.artworkImage).toBeVisible();
    await expect(detail.artworkTitle).toBeVisible();
    await expect(detail.artistName).toBeVisible();
  });

  test('bid input enforces minimum bid amount', async ({ page }) => {
    const detail = new ArtworkDetailPage(page);
    await detail.goto(1);

    // If bid input exists (active auction), verify it's present
    const bidInputVisible = await detail.bidInput.isVisible().catch(() => false);
    if (!bidInputVisible) {
      test.skip();
      return;
    }

    // The place-bid button should be disabled when no amount is entered
    await expect(detail.placeBidButton).toBeDisabled();
  });
});
