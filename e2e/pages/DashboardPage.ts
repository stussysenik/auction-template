import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Page Object for the artist dashboard.
 *
 * Covers the dashboard overview (/dashboard), artwork management
 * (/dashboard/artworks), artwork creation (/dashboard/artworks/new),
 * and profile editor (/dashboard/profile).
 *
 * Auth is cookie-based. Tests that exercise protected routes must inject
 * a mock session via `page.route('/auth/me', ...)` before navigating.
 */
export class DashboardPage extends BasePage {
  // ── Overview ────────────────────────────────────────────────────────────────

  /** The four stat cards in the overview grid. */
  readonly statsSection: Locator;
  readonly statCards: Locator;

  // ── Artwork list ────────────────────────────────────────────────────────────

  readonly artworkList: Locator;
  readonly artworkRows: Locator;
  readonly newArtworkLink: Locator;
  readonly emptyState: Locator;

  // ── Create form ─────────────────────────────────────────────────────────────

  readonly createForm: Locator;
  readonly titleInput: Locator;
  readonly mediumSelect: Locator;
  readonly yearInput: Locator;
  readonly widthInput: Locator;
  readonly heightInput: Locator;
  readonly priceInput: Locator;
  readonly imageUrlInput: Locator;
  readonly durationInput: Locator;
  readonly submitDraftBtn: Locator;
  readonly apiErrorAlert: Locator;

  // ── Profile editor ──────────────────────────────────────────────────────────

  readonly profileForm: Locator;
  readonly bioTextarea: Locator;
  readonly saveProfileBtn: Locator;
  readonly profileSuccessBanner: Locator;

  constructor(page: Page) {
    super(page);

    // Overview
    this.statsSection = page.locator('section[aria-label="Overview statistics"]');
    this.statCards = page.locator('section[aria-label="Overview statistics"] p');

    // Artwork list
    this.artworkList = page.locator('ul[aria-label="Artwork list"]');
    this.artworkRows = page.locator('ul[aria-label="Artwork list"] li');
    this.newArtworkLink = page.getByText('+ New Artwork');
    this.emptyState = page.locator('p').filter({ hasText: /No artworks yet|No artist profile/ });

    // Create form
    this.createForm = page.locator('form[aria-label="Create artwork form"]');
    this.titleInput = page.locator('#title');
    this.mediumSelect = page.locator('#medium');
    this.yearInput = page.locator('#year');
    this.widthInput = page.locator('#width');
    this.heightInput = page.locator('#height');
    this.priceInput = page.locator('#starting_price_dollars');
    this.imageUrlInput = page.locator('#image-url-0');
    this.durationInput = page.locator('#duration_minutes');
    this.submitDraftBtn = page.getByRole('button', { name: 'Save as Draft' });
    this.apiErrorAlert = page.locator('[role="alert"]').filter({ hasText: /HTTP|error|Error/ });

    // Profile editor
    this.profileForm = page.locator('form[aria-label="Edit profile form"]');
    this.bioTextarea = page.locator('#bio');
    this.saveProfileBtn = page.getByRole('button', { name: 'Save changes' });
    this.profileSuccessBanner = page.locator('[role="status"]').filter({ hasText: 'Profile updated' });
  }

  // ── Navigation helpers ───────────────────────────────────────────────────────

  async gotoOverview() {
    await this.navigate('/dashboard');
  }

  async gotoArtworks() {
    await this.navigate('/dashboard/artworks');
  }

  async gotoNewArtwork() {
    await this.navigate('/dashboard/artworks/new');
  }

  async gotoProfile() {
    await this.navigate('/dashboard/profile');
  }

  // ── Auth injection ────────────────────────────────────────────────────────────

  /**
   * Intercepts GET /auth/me with a fake authenticated artist session.
   * Call this before navigating to any dashboard route.
   *
   * The mock artist id (42) must match any follow-up API mocks in the same test.
   */
  async injectAuthSession(page: Page, artistId = 42) {
    await page.route('**/auth/me', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 1,
          email: 'test@example.com',
          role: 'artist',
          artist: { id: artistId, name: 'Test Artist' },
        }),
      });
    });
  }

  // ── Artwork helpers ───────────────────────────────────────────────────────────

  /**
   * Returns the row locator for the artwork with the given title.
   * Scopes to `ul[aria-label="Artwork list"]` for precision.
   */
  artworkRowByTitle(title: string): Locator {
    return this.artworkRows.filter({ hasText: title });
  }

  /**
   * Returns the status badge text within a specific artwork row.
   */
  async getArtworkStatus(row: Locator): Promise<string | null> {
    // Status badge is rendered as a <span> with class badge_draft / badge_listed etc.
    // The visible text is the status word itself.
    return row.locator('span').filter({ hasText: /^(draft|listed|sold|archived)$/ }).textContent();
  }

  /**
   * Clicks the Publish button in the given artwork row.
   */
  async publishArtwork(row: Locator) {
    await row.getByRole('button', { name: /Publish/ }).click();
  }

  /**
   * Clicks the Archive button in the given artwork row.
   */
  async archiveArtwork(row: Locator) {
    await row.getByRole('button', { name: /Archive/ }).click();
  }
}
