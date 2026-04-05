import { MemoryRouter } from 'react-router-dom';
import { ArtworkManagement } from './ArtworkManagement';

/**
 * Component tests for ArtworkManagement.
 *
 * Uses cy.intercept() to stub the two HTTP calls the component makes:
 *   1. GET /auth/me  (via useCurrentUser → api.me())
 *   2. GET /api/artworks?artist_id=1  (artwork list)
 *
 * The component is wrapped in MemoryRouter because it renders <Link> elements.
 *
 * NOTE: useCurrentUser caches its result at module scope across tests in the
 * same spec run.  We intercept /auth/me in every test so the first execution
 * populates the cache with our mock user; subsequent tests simply see the
 * cached value and skip the network call — which is fine because all tests
 * use the same mock user (artist id=1).
 */

const RAILS_URL = 'http://localhost:3000';

const mockUser = {
  id: 1,
  email: 'artist@example.com',
  role: 'artist',
  artist: { id: 1, name: 'Test Artist' },
};

const mockArtworks = [
  {
    id: 1,
    title: 'Midnight Wave',
    status: 'draft',
    starting_price_cents: 150000,
    medium: 'Oil',
    auction_mode: 'fixed',
    artwork_images: [],
  },
  {
    id: 2,
    title: 'Solar Bloom',
    status: 'listed',
    starting_price_cents: 250000,
    medium: 'Acrylic',
    auction_mode: 'open',
    artwork_images: [],
  },
  {
    id: 3,
    title: 'Deep Current',
    status: 'sold',
    starting_price_cents: 350000,
    medium: 'Digital',
    auction_mode: 'drop',
    artwork_images: [],
  },
];

function mountWithRouter() {
  return cy.mount(
    <MemoryRouter>
      <ArtworkManagement />
    </MemoryRouter>
  );
}

describe('ArtworkManagement', () => {
  beforeEach(() => {
    // Intercept auth — only fires on first mount (module cache kicks in after)
    cy.intercept('GET', `${RAILS_URL}/auth/me`, { body: mockUser }).as('getMe');

    // Intercept artwork list
    cy.intercept(
      'GET',
      `${RAILS_URL}/api/artworks?artist_id=1`,
      { body: mockArtworks }
    ).as('getArtworks');
  });

  it('mounts without errors', () => {
    mountWithRouter();
    cy.contains('Artworks').should('be.visible');
  });

  it('renders all artworks after data loads', () => {
    mountWithRouter();
    // Wait for the artworks to appear (intercept resolves immediately)
    cy.contains('Midnight Wave').should('be.visible');
    cy.contains('Solar Bloom').should('be.visible');
    cy.contains('Deep Current').should('be.visible');
  });

  it('shows all filter buttons', () => {
    mountWithRouter();
    cy.contains('button', 'All').should('be.visible');
    cy.contains('button', 'Draft').should('be.visible');
    cy.contains('button', 'Listed').should('be.visible');
    cy.contains('button', 'Sold').should('be.visible');
    cy.contains('button', 'Archived').should('be.visible');
  });

  it('filters to only draft artworks when Draft is clicked', () => {
    mountWithRouter();

    // Wait for artworks to be visible first
    cy.contains('Midnight Wave').should('be.visible');

    // Click Draft filter
    cy.contains('button', 'Draft').click();

    // Only draft artwork visible
    cy.contains('Midnight Wave').should('be.visible');
    cy.contains('Solar Bloom').should('not.exist');
    cy.contains('Deep Current').should('not.exist');
  });

  it('shows all artworks again after clicking All', () => {
    mountWithRouter();
    cy.contains('Midnight Wave').should('be.visible');

    // Filter down then reset
    cy.contains('button', 'Draft').click();
    cy.contains('Solar Bloom').should('not.exist');

    cy.contains('button', 'All').click();
    cy.contains('Solar Bloom').should('be.visible');
    cy.contains('Deep Current').should('be.visible');
  });

  it('shows empty state message when filter has no matches', () => {
    mountWithRouter();
    cy.contains('Midnight Wave').should('be.visible');

    cy.contains('button', 'Archived').click();
    cy.contains('No archived artworks').should('be.visible');
  });
});
