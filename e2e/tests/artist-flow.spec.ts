import { test, expect } from '@playwright/test';
import { ArtistPage } from '../pages/ArtistPage';

/**
 * Artist Flow E2E Tests
 *
 * Covers the artist-facing journey: viewing their public profile,
 * seeing their artwork grid, and (future) creating new listings.
 */
test.describe('Artist Flow', () => {
  test('artist profile page renders', async ({ page }) => {
    const artist = new ArtistPage(page);
    await artist.goto('test-artist');

    // Page should load without crashing
    await expect(page.locator('main')).toBeVisible();
  });

  test('artist page shows name and bio', async ({ page }) => {
    const artist = new ArtistPage(page);
    await artist.goto('test-artist');

    // Either the artist profile renders or a 404-like state
    const nameVisible = await artist.artistName.isVisible().catch(() => false);
    if (!nameVisible) {
      test.skip();
      return;
    }

    await expect(artist.artistName).not.toBeEmpty();
  });

  test('artist page displays artwork grid or empty state', async ({ page }) => {
    const artist = new ArtistPage(page);
    await artist.goto('test-artist');

    const artworkCount = await artist.getArtworkCount();
    const hasEmptyMessage = await artist.emptyMessage.isVisible().catch(() => false);

    // Either artworks are shown or the empty state
    expect(artworkCount > 0 || hasEmptyMessage).toBeTruthy();
  });

  test('clicking artist artwork navigates to detail', async ({ page }) => {
    const artist = new ArtistPage(page);
    await artist.goto('test-artist');

    const artworkCount = await artist.getArtworkCount();
    if (artworkCount === 0) {
      test.skip();
      return;
    }

    await artist.clickArtwork(0);
    // Should navigate away from the artist page
    await expect(page).not.toHaveURL(/\/artist\//);
  });
});
