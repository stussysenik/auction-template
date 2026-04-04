import { GalleryGrid } from './GalleryGrid';
import type { ArtworkSummary } from './ArtworkCard';

/**
 * Component tests for GalleryGrid.
 *
 * Verifies the grid renders artwork cards correctly,
 * handles empty state, and shows skeleton loaders.
 */

const mockArtworks: ArtworkSummary[] = [
  {
    id: 1,
    title: 'Sunset Over the City',
    artist_name: 'Alice Park',
    image_url: 'https://placehold.co/400x400/e2e8f0/64748b?text=Art+1',
    current_price: 2500,
    status: 'active',
  },
  {
    id: 2,
    title: 'Abstract Harmony',
    artist_name: 'Bob Chen',
    image_url: 'https://placehold.co/400x400/e2e8f0/64748b?text=Art+2',
    current_price: null,
    status: 'upcoming',
  },
  {
    id: 3,
    title: 'Ocean Depths',
    artist_name: 'Carol Wu',
    image_url: 'https://placehold.co/400x400/e2e8f0/64748b?text=Art+3',
    current_price: 7800,
    status: 'sold',
  },
];

describe('GalleryGrid', () => {
  it('renders artwork cards for each item', () => {
    cy.mount(<GalleryGrid artworks={mockArtworks} />);
    cy.get('article').should('have.length', 3);
  });

  it('shows skeleton loaders when loading', () => {
    cy.mount(<GalleryGrid artworks={[]} loading />);
    cy.get('.skeleton').should('exist');
  });

  it('calls onArtworkClick with the correct ID', () => {
    const onClick = cy.stub().as('artworkClick');
    cy.mount(<GalleryGrid artworks={mockArtworks} onArtworkClick={onClick} />);
    cy.get('article').first().click();
    cy.get('@artworkClick').should('have.been.calledWith', 1);
  });

  it('renders empty grid when no artworks provided', () => {
    cy.mount(<GalleryGrid artworks={[]} />);
    cy.get('article').should('have.length', 0);
  });
});
