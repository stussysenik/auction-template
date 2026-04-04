# Payment Processing

Stripe Connect integration for artist payouts. Covers the full payment lifecycle: buyer checkout, escrow hold, artist payout, and multi-currency support. Rails-managed payment processing with Stripe Connect direct charges ensuring artists receive funds minus only Stripe fees and an optional configurable platform fee.

## ADDED Requirements

### Requirement: Stripe Connect Onboarding

Artist SHALL complete Stripe Connect onboarding before the system permits listing artworks for sale. The system MUST store the Stripe connected account ID and onboarding status for each artist.

#### Scenario: Artist starts onboarding

- **WHEN** an artist initiates Stripe Connect onboarding from their dashboard
- **THEN** the system SHALL generate a Stripe Connect Account Link
- **AND** redirect the artist to Stripe's hosted onboarding flow
- **AND** persist the connected account ID with status `pending`.

#### Scenario: Artist completes onboarding

- **WHEN** Stripe sends an `account.updated` webhook indicating the artist's account is fully onboarded
- **THEN** the system SHALL update the artist's onboarding status to `active`
- **AND** the artist MUST be able to create and publish artwork listings.

#### Scenario: Incomplete onboarding blocks listing

- **WHEN** an artist with onboarding status other than `active` attempts to publish a listing
- **THEN** the system SHALL reject the publish action
- **AND** display a message directing the artist to complete Stripe Connect onboarding.

---

### Requirement: Buyer Checkout

System SHALL create a Stripe PaymentIntent with an escrow hold when a buyer wins a timed auction, wins an open bidding session, or purchases a fixed-price listing. The PaymentIntent MUST use the `capture_method: manual` parameter to authorize without immediate capture.

#### Scenario: Timed auction winner charged

- **WHEN** a timed auction ends and a winning bidder is determined
- **THEN** the system SHALL create a PaymentIntent for the winning bid amount
- **AND** authorize the buyer's payment method via `capture_method: manual`
- **AND** record the payment with status `authorized` in the payments table
- **AND** notify the buyer and artist of the successful authorization.

#### Scenario: Fixed price buyer charged

- **WHEN** a buyer clicks "Purchase" on a fixed-price listing
- **THEN** the system SHALL create a PaymentIntent for the listing price
- **AND** authorize the buyer's payment method via `capture_method: manual`
- **AND** mark the listing as `sold`
- **AND** record the payment with status `authorized`.

#### Scenario: Payment fails gracefully

- **WHEN** a PaymentIntent authorization fails (insufficient funds, declined card, network error)
- **THEN** the system SHALL NOT mark the listing as sold
- **AND** display a clear error message to the buyer with failure reason
- **AND** log the failure event for admin review
- **AND** for timed auctions, the system MUST offer the item to the next highest bidder if one exists.

---

### Requirement: Escrow Hold

System SHALL hold authorized payment in escrow until the artist confirms shipment or a 7-day auto-release timer expires. The escrow pattern ensures buyers are protected while giving artists time to fulfill orders.

#### Scenario: Artist confirms release

- **WHEN** the artist marks the order as shipped and confirms payout release from their dashboard
- **THEN** the system SHALL capture the authorized PaymentIntent
- **AND** transition the payment status from `authorized` to `captured`
- **AND** initiate the payout transfer to the artist's connected Stripe account.

#### Scenario: Auto-release after 7 days

- **WHEN** 7 calendar days have elapsed since payment authorization without artist action
- **THEN** the system SHALL automatically capture the PaymentIntent
- **AND** transition the payment status to `captured`
- **AND** initiate the payout transfer to the artist's connected Stripe account
- **AND** notify the artist that the auto-release has occurred.

#### Scenario: Buyer disputes before release

- **WHEN** a buyer initiates a dispute while the payment is still in `authorized` (uncaptured) status
- **THEN** the system SHALL cancel the PaymentIntent authorization
- **AND** transition the payment status to `disputed`
- **AND** notify the artist and admin of the dispute
- **AND** the listing MUST be returned to available status if applicable.

---

### Requirement: Artist Payout

System SHALL transfer funds to the artist's connected Stripe account minus an optional platform fee. The platform fee MUST be configurable at the system level with a default of 0% (zero platform tax).

#### Scenario: Payout after confirmation

- **WHEN** a payment has been captured (via artist confirmation or auto-release)
- **THEN** the system SHALL create a Stripe Transfer to the artist's connected account
- **AND** the transfer amount MUST equal the captured amount minus Stripe fees minus platform fee
- **AND** record the transfer with status `completed` in the payments table
- **AND** notify the artist of the successful payout.

#### Scenario: Payout with platform fee

- **WHEN** the platform fee is configured to a non-zero percentage (e.g., 5%)
- **THEN** the system SHALL calculate the platform fee as a percentage of the captured amount
- **AND** the Transfer to the artist MUST equal `captured_amount - stripe_fees - platform_fee`
- **AND** the platform fee amount MUST be recorded on the payment record for audit purposes.

#### Scenario: Payout failure handling

- **WHEN** a Stripe Transfer to the artist's connected account fails
- **THEN** the system SHALL record the failure reason on the payment record
- **AND** retry the transfer up to 3 times with exponential backoff
- **AND** if all retries fail, transition the payment status to `payout_failed`
- **AND** notify the admin for manual intervention
- **AND** the buyer's captured funds MUST remain held until the payout is resolved.

---

### Requirement: Multi-currency

System SHALL support payments in the buyer's local currency with automatic conversion. Stripe's built-in currency conversion MUST be used, and the system SHALL display prices in the buyer's detected currency.

#### Scenario: USD purchase

- **WHEN** a buyer with a USD payment method purchases an artwork listed in USD
- **THEN** the system SHALL create the PaymentIntent in USD
- **AND** no currency conversion SHALL occur
- **AND** the displayed price MUST match the listing price exactly.

#### Scenario: EUR purchase

- **WHEN** a buyer with a EUR payment method purchases an artwork listed in USD
- **THEN** the system SHALL create the PaymentIntent in EUR using Stripe's automatic currency conversion
- **AND** display the converted EUR amount to the buyer before confirmation
- **AND** record both the original listing currency/amount and the charged currency/amount on the payment record.

#### Scenario: Currency displayed correctly

- **WHEN** a buyer views an artwork listing
- **THEN** the system SHALL detect the buyer's locale via browser settings or account preferences
- **AND** display the price in the buyer's local currency with the appropriate currency symbol
- **AND** include a notation showing the original listing currency if different from the displayed currency.
