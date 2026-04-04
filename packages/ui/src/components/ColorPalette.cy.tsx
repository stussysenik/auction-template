import { ColorPalette } from './ColorPalette';
import type { ColorSwatch } from './ColorPalette';

/**
 * Component tests for ColorPalette.
 *
 * Verifies the palette renders swatches proportionally,
 * handles hover tooltips, and handles empty state.
 */

const mockColors: ColorSwatch[] = [
  { hex: '#1a1a2e', coverage_pct: 40 },
  { hex: '#16213e', coverage_pct: 30 },
  { hex: '#0f3460', coverage_pct: 20 },
  { hex: '#e94560', coverage_pct: 10 },
];

describe('ColorPalette', () => {
  it('renders a swatch for each color', () => {
    cy.mount(<ColorPalette colors={mockColors} />);
    cy.get('[role="listitem"]').should('have.length', 4);
  });

  it('sets background color on each swatch', () => {
    cy.mount(<ColorPalette colors={mockColors} />);
    cy.get('[role="listitem"]')
      .first()
      .should('have.css', 'background-color', 'rgb(26, 26, 46)');
  });

  it('shows tooltip on hover', () => {
    cy.mount(<ColorPalette colors={mockColors} />);
    cy.get('[role="listitem"]').first().trigger('mouseenter');
    cy.contains('#1a1a2e').should('be.visible');
    cy.contains('40.0%').should('be.visible');
  });

  it('hides tooltip on mouse leave', () => {
    cy.mount(<ColorPalette colors={mockColors} />);
    cy.get('[role="listitem"]').first().trigger('mouseenter');
    cy.contains('#1a1a2e').should('be.visible');
    cy.get('[role="listitem"]').first().trigger('mouseleave');
    cy.contains('#1a1a2e').should('not.exist');
  });

  it('renders nothing when colors array is empty', () => {
    cy.mount(<ColorPalette colors={[]} />);
    cy.get('[role="list"]').should('not.exist');
  });

  it('provides accessible labels for each swatch', () => {
    cy.mount(<ColorPalette colors={mockColors} />);
    cy.get('[role="listitem"]')
      .first()
      .should('have.attr', 'aria-label', '#1a1a2e \u2014 40.0%');
  });
});
