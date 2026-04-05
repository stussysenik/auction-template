import { OpenBiddingRoom } from './OpenBiddingRoom';
import type { BidEntry } from './AuctionRoom';

/**
 * Component tests for OpenBiddingRoom.
 *
 * Verifies artist-only Close Auction control, onClose callback,
 * non-artist view, and bid form rendering.
 */

const mockBidHistory: BidEntry[] = [
  { id: 1, bidder_alias: 'Collector A', amount: 1500, placed_at: new Date().toISOString() },
  { id: 2, bidder_alias: 'Collector B', amount: 1800, placed_at: new Date().toISOString() },
];

describe('OpenBiddingRoom — non-artist view', () => {
  it('does not show Close Auction button for non-artist', () => {
    cy.mount(
      <OpenBiddingRoom
        artworkTitle="Urban Flux"
        currentPrice={1500}
        minIncrement={100}
        bidHistory={mockBidHistory}
        status="active"
        isArtist={false}
      />
    );
    cy.get('[data-testid="close-auction"]').should('not.exist');
  });

  it('shows the bid form for non-artist in active state', () => {
    cy.mount(
      <OpenBiddingRoom
        artworkTitle="Urban Flux"
        currentPrice={1500}
        minIncrement={100}
        bidHistory={mockBidHistory}
        status="active"
        isArtist={false}
      />
    );
    cy.get('[data-testid="place-bid"]').should('be.visible');
  });
});

describe('OpenBiddingRoom — artist view', () => {
  it('shows Close Auction button for artist in active state', () => {
    cy.mount(
      <OpenBiddingRoom
        artworkTitle="Urban Flux"
        currentPrice={1500}
        minIncrement={100}
        bidHistory={mockBidHistory}
        status="active"
        isArtist={true}
      />
    );
    cy.get('[data-testid="close-auction"]').should('be.visible');
    cy.contains('Close Auction').should('be.visible');
  });

  it('calls onClose when Close Auction is clicked', () => {
    const onClose = cy.stub().as('closeHandler');
    cy.mount(
      <OpenBiddingRoom
        artworkTitle="Urban Flux"
        currentPrice={1500}
        minIncrement={100}
        bidHistory={mockBidHistory}
        status="active"
        isArtist={true}
        onClose={onClose}
      />
    );
    cy.get('[data-testid="close-auction"]').click();
    cy.get('@closeHandler').should('have.been.calledOnce');
  });

  it('does not show Close Auction when status is not active', () => {
    cy.mount(
      <OpenBiddingRoom
        artworkTitle="Urban Flux"
        currentPrice={1500}
        minIncrement={100}
        bidHistory={mockBidHistory}
        status="sold"
        isArtist={true}
      />
    );
    cy.get('[data-testid="close-auction"]').should('not.exist');
  });
});

describe('OpenBiddingRoom — bid history', () => {
  it('renders bid history entries', () => {
    cy.mount(
      <OpenBiddingRoom
        artworkTitle="Urban Flux"
        currentPrice={1800}
        minIncrement={100}
        bidHistory={mockBidHistory}
        status="active"
        isArtist={false}
      />
    );
    cy.get('[data-testid="bid-history"]').should('exist');
    cy.contains('Collector A').should('be.visible');
    cy.contains('Collector B').should('be.visible');
  });

  it('shows empty history message when no bids', () => {
    cy.mount(
      <OpenBiddingRoom
        artworkTitle="Urban Flux"
        currentPrice={1000}
        minIncrement={100}
        bidHistory={[]}
        status="active"
        isArtist={false}
      />
    );
    cy.contains('No bids yet').should('be.visible');
  });
});
