import { GalleryGrid } from './GalleryGrid';
import type { ArtworkSummary } from './ArtworkCard';
import '../tokens/base.css';
import '../tokens/theme-inverted.css';

const mockArtworks: ArtworkSummary[] = [
  {
    id: 1,
    title: 'Skull Crown',
    artist_name: 'Mira Volkov',
    image_url: '/images/01-skull-crown.jpg',
    current_price: 2500,
    status: 'active',
  },
  {
    id: 2,
    title: 'Boxing Angel',
    artist_name: 'Mira Volkov',
    image_url: '/images/02-boxing-angel.jpg',
    current_price: 1800,
    status: 'upcoming',
  },
];

describe('Theme Switching', () => {
  it('renders in default theme', () => {
    cy.mount(<GalleryGrid artworks={mockArtworks} />);
    cy.get('body').should('be.visible');
    // Default theme should have light background
    cy.document().then((doc) => {
      const bg = getComputedStyle(doc.documentElement).getPropertyValue('--color-bg').trim();
      expect(bg).to.equal('#ffffff');
    });
  });

  it('switches to inverted theme', () => {
    cy.mount(<GalleryGrid artworks={mockArtworks} />);
    cy.document().then((doc) => {
      doc.documentElement.dataset.theme = 'inverted';
    });
    cy.document().then((doc) => {
      const bg = getComputedStyle(doc.documentElement).getPropertyValue('--color-bg').trim();
      expect(bg).to.equal('#000000');
      const text = getComputedStyle(doc.documentElement).getPropertyValue('--color-text').trim();
      expect(text).to.equal('#ffffff');
    });
  });

  it('reverts when theme is cleared', () => {
    cy.mount(<GalleryGrid artworks={mockArtworks} />);
    cy.document().then((doc) => {
      doc.documentElement.dataset.theme = 'inverted';
    });
    cy.document().then((doc) => {
      delete doc.documentElement.dataset.theme;
    });
    cy.document().then((doc) => {
      const bg = getComputedStyle(doc.documentElement).getPropertyValue('--color-bg').trim();
      expect(bg).to.equal('#ffffff');
    });
  });
});
