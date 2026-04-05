import { DropRoom } from './DropRoom';

/**
 * Component tests for DropRoom.
 *
 * Covers the waiting room (scheduled) and live room (active) states,
 * queue-join interaction, claim interaction, and sold-out disabled state.
 */

const futureTime = new Date(Date.now() + 3_600_000).toISOString(); // 1 hour from now

describe('DropRoom — scheduled state', () => {
  it('shows Join Queue button when user has not joined', () => {
    cy.mount(
      <DropRoom
        artworkTitle="Neon Drift"
        status="scheduled"
        startsAt={futureTime}
        inventoryCount={5}
        queuePosition={null}
        queueSize={12}
      />
    );
    cy.get('[data-testid="join-queue"]').should('be.visible');
    cy.contains('Join Queue').should('be.visible');
  });

  it('calls onJoinQueue when Join Queue is clicked', () => {
    const onJoinQueue = cy.stub().as('joinQueue');
    cy.mount(
      <DropRoom
        artworkTitle="Neon Drift"
        status="scheduled"
        startsAt={futureTime}
        inventoryCount={5}
        queuePosition={null}
        queueSize={12}
        onJoinQueue={onJoinQueue}
      />
    );
    cy.get('[data-testid="join-queue"]').click();
    cy.get('@joinQueue').should('have.been.calledOnce');
  });

  it('shows queue position once the user has joined', () => {
    cy.mount(
      <DropRoom
        artworkTitle="Neon Drift"
        status="scheduled"
        startsAt={futureTime}
        inventoryCount={5}
        queuePosition={3}
        queueSize={12}
      />
    );
    cy.get('[data-testid="queue-position"]').should('be.visible');
    cy.contains('#3').should('be.visible');
    // Join Queue button disappears once user has a position
    cy.get('[data-testid="join-queue"]').should('not.exist');
  });
});

describe('DropRoom — active state', () => {
  it('shows Claim button when inventory is available', () => {
    cy.mount(
      <DropRoom
        artworkTitle="Neon Drift"
        status="active"
        startsAt={null}
        inventoryCount={5}
        queuePosition={null}
        queueSize={0}
      />
    );
    cy.get('[data-testid="claim-button"]').should('be.visible');
    cy.contains('Claim').should('be.visible');
  });

  it('calls onClaim when Claim is clicked', () => {
    const onClaim = cy.stub().as('claimHandler');
    cy.mount(
      <DropRoom
        artworkTitle="Neon Drift"
        status="active"
        startsAt={null}
        inventoryCount={5}
        queuePosition={null}
        queueSize={0}
        onClaim={onClaim}
      />
    );
    cy.get('[data-testid="claim-button"]').click();
    cy.get('@claimHandler').should('have.been.calledOnce');
  });

  it('disables the claim button when inventory is 0', () => {
    cy.mount(
      <DropRoom
        artworkTitle="Neon Drift"
        status="active"
        startsAt={null}
        inventoryCount={0}
        queuePosition={null}
        queueSize={0}
      />
    );
    cy.get('[data-testid="claim-button"]').should('be.disabled');
  });

  it('shows Sold Out label on the claim button when inventory is 0', () => {
    cy.mount(
      <DropRoom
        artworkTitle="Neon Drift"
        status="active"
        startsAt={null}
        inventoryCount={0}
        queuePosition={null}
        queueSize={0}
      />
    );
    cy.get('[data-testid="claim-button"]').should('contain.text', 'Sold Out');
  });
});
