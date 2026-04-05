import { ArtworkCard } from './ArtworkCard';
import type { ArtworkSummary } from './ArtworkCard';

/**
 * Component tests for ArtworkCard.
 *
 * Verifies rendering of artwork metadata, status badges,
 * skeleton state, and click interactions.
 */

const mockArtwork: ArtworkSummary = {
  id: 1,
  title: 'Neon Dreams',
  artist_name: 'Test Artist',
  image_url: 'https://placehold.co/400x400/e2e8f0/64748b?text=Neon',
  current_price: 1500,
  status: 'active',
};

describe('ArtworkCard', () => {
  it('renders artwork title and artist name', () => {
    cy.mount(<ArtworkCard artwork={mockArtwork} />);
    cy.contains('Neon Dreams').should('be.visible');
    cy.contains('Test Artist').should('be.visible');
  });

  it('displays the current price', () => {
    cy.mount(<ArtworkCard artwork={mockArtwork} />);
    cy.contains('$1,500').should('be.visible');
  });

  it('shows the correct status badge', () => {
    cy.mount(<ArtworkCard artwork={mockArtwork} />);
    cy.contains('"LIVE"').should('be.visible');
  });

  it('renders skeleton state when skeleton prop is true', () => {
    cy.mount(<ArtworkCard skeleton />);
    cy.get('.skeleton').should('exist');
    cy.contains('Neon Dreams').should('not.exist');
  });

  it('renders skeleton state when artwork is undefined', () => {
    cy.mount(<ArtworkCard />);
    cy.get('.skeleton').should('exist');
  });

  it('handles artwork with null price', () => {
    const noPriceArtwork: ArtworkSummary = {
      ...mockArtwork,
      current_price: null,
      status: 'upcoming',
    };
    cy.mount(<ArtworkCard artwork={noPriceArtwork} />);
    cy.contains('Upcoming').should('be.visible');
    cy.contains('$').should('not.exist');
  });

  it('fires onClick callback when clicked', () => {
    const onClick = cy.stub().as('cardClick');
    cy.mount(<ArtworkCard artwork={mockArtwork} onClick={onClick} />);
    cy.get('article').click();
    cy.get('@cardClick').should('have.been.calledOnce');
  });
});
