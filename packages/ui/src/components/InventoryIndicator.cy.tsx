import { InventoryIndicator } from './InventoryIndicator';

/**
 * Component tests for InventoryIndicator.
 *
 * Verifies count rendering, sold-out state, and live updates
 * when the count prop changes between renders.
 */

describe('InventoryIndicator', () => {
  it('displays remaining count when count > 0', () => {
    cy.mount(<InventoryIndicator count={10} />);
    cy.contains('10 remaining').should('be.visible');
  });

  it('shows Sold Out when count is 0', () => {
    cy.mount(<InventoryIndicator count={0} />);
    cy.contains('Sold Out').should('be.visible');
  });

  it('does not render the sold-out element when count > 0', () => {
    cy.mount(<InventoryIndicator count={5} />);
    cy.get('[data-testid="sold-out"]').should('not.exist');
    cy.get('[data-testid="inventory-count"]').should('be.visible');
  });

  it('updates displayed count when prop changes to a lower value', () => {
    // Mount with initial count
    cy.mount(<InventoryIndicator count={5} />);
    cy.contains('5 remaining').should('be.visible');

    // Rerender with lower count
    cy.mount(<InventoryIndicator count={3} />);
    cy.contains('3 remaining').should('be.visible');
  });

  it('transitions from count to Sold Out when count drops to 0', () => {
    cy.mount(<InventoryIndicator count={1} />);
    cy.contains('1 remaining').should('be.visible');

    cy.mount(<InventoryIndicator count={0} />);
    cy.contains('Sold Out').should('be.visible');
    cy.get('[data-testid="inventory-count"]').should('not.exist');
  });
});
