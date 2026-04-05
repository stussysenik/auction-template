import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Page Object for the artist profile page.
 *
 * Displays the artist's name, bio, avatar, and a grid of their
 * artworks. Used by both public visitors and the artist themselves
 * to preview how their storefront looks.
 */
export class ArtistPage extends BasePage {
  readonly artistName: Locator;
  readonly artistBio: Locator;
  readonly artistAvatar: Locator;
  readonly artworkGrid: Locator;
  readonly artworkCards: Locator;
  readonly emptyMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.artistName = page.locator('[data-testid="artist-name"]');
    this.artistBio = page.locator('[data-testid="artist-bio"]');
    this.artistAvatar = page.locator('[data-testid="artist-avatar"]');
    this.artworkGrid = page.locator('[data-testid="artist-artwork-grid"]');
    this.artworkCards = page.locator('[data-testid="artwork-card"]');
    this.emptyMessage = page.locator('[data-testid="empty-artworks"]');
  }

  async goto(artistSlug: string) {
    await this.navigate(`/artists/${artistSlug}`);
  }

  async getArtworkCount() {
    return this.artworkCards.count();
  }

  async clickArtwork(index: number) {
    await this.artworkCards.nth(index).click();
  }

  async getArtistNameText() {
    return this.artistName.textContent();
  }
}
