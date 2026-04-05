import { FixedPriceRoom } from './FixedPriceRoom';

/**
 * Component tests for FixedPriceRoom.
 *
 * Verifies the Buy Now button, purchase callback, sold-out state,
 * and price display across active and sold-out scenarios.
 */

describe('FixedPriceRoom', () => {
  it('shows Buy Now button when inventory is available', () => {
    cy.mount(
      <FixedPriceRoom
        artworkTitle="Mystic Bloom"
        price={1200}
        inventoryCount={3}
        status="active"
      />
    );
    cy.get('[data-testid="buy-now"]').should('be.visible');
    cy.contains('Buy Now').should('be.visible');
  });

  it('calls onPurchase when Buy Now is clicked', () => {
    const onPurchase = cy.stub().as('purchaseHandler');
    cy.mount(
      <FixedPriceRoom
        artworkTitle="Mystic Bloom"
        price={1200}
        inventoryCount={3}
        status="active"
        onPurchase={onPurchase}
      />
    );
    cy.get('[data-testid="buy-now"]').click();
    cy.get('@purchaseHandler').should('have.been.calledOnce');
  });

  it('shows Sold Out label and disables button when inventory is 0', () => {
    cy.mount(
      <FixedPriceRoom
        artworkTitle="Mystic Bloom"
        price={1200}
        inventoryCount={0}
        status="active"
      />
    );
    cy.get('[data-testid="buy-now"]').should('be.disabled');
    cy.get('[data-testid="buy-now"]').should('contain.text', 'Sold Out');
  });

  it('does not render the Buy Now button when status is not active', () => {
    cy.mount(
      <FixedPriceRoom
        artworkTitle="Mystic Bloom"
        price={1200}
        inventoryCount={3}
        status="upcoming"
      />
    );
    cy.get('[data-testid="buy-now"]').should('not.exist');
  });

  it('displays the formatted price', () => {
    cy.mount(
      <FixedPriceRoom
        artworkTitle="Mystic Bloom"
        price={4500}
        inventoryCount={2}
        status="active"
      />
    );
    cy.get('[data-testid="fixed-price"]').should('contain.text', '4,500');
  });

  it('displays the artwork title', () => {
    cy.mount(
      <FixedPriceRoom
        artworkTitle="Mystic Bloom"
        price={1200}
        inventoryCount={1}
        status="active"
      />
    );
    cy.get('[data-testid="artwork-title"]').should('contain.text', 'Mystic Bloom');
  });
});
