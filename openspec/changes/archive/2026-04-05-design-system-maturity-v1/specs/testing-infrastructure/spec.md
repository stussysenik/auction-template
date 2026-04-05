# testing-infrastructure

Delta spec for testing-infrastructure capability — adds Cypress component tests for Phase 4-5 components.

---

## ADDED Requirements

### Requirement: Dashboard Component Tests

The system SHALL have Cypress component tests for key dashboard components verifying interactive behavior: form submission, filter toggling, and status transitions.

#### Scenario: ArtworkManagement filter test

- **WHEN** Cypress mounts the ArtworkManagement component with mock artworks in multiple statuses
- **THEN** clicking a filter button SHALL show only artworks matching that status
- **AND** clicking "All" SHALL show all artworks

#### Scenario: InventoryIndicator animation test

- **WHEN** Cypress mounts the InventoryIndicator component and changes the count prop
- **THEN** the component SHALL display the updated count
- **AND** SHALL show "Sold Out" when count reaches 0

### Requirement: Auction Mode Component Tests

The system SHALL have Cypress component tests for auction mode components verifying mode-specific behavior.

#### Scenario: DropRoom queue join test

- **WHEN** Cypress mounts the DropRoom component in scheduled state
- **THEN** a "Join Queue" button SHALL be visible
- **AND** clicking it SHALL call the onJoinQueue callback

#### Scenario: FixedPriceRoom purchase test

- **WHEN** Cypress mounts the FixedPriceRoom component with inventory > 0
- **THEN** a "Buy Now" button SHALL be visible and enabled
- **AND** clicking it SHALL call the onPurchase callback

#### Scenario: OpenBiddingRoom artist close test

- **WHEN** Cypress mounts the OpenBiddingRoom component with isArtist=true
- **THEN** a "Close Auction" button SHALL be visible
- **AND** clicking it SHALL call the onClose callback
