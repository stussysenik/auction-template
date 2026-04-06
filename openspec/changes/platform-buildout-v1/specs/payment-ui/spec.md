## ADDED Requirements

### Requirement: Stripe Connect onboarding in artist dashboard
The system SHALL display a Stripe Connect onboarding section in the artist dashboard when the artist has not completed Stripe setup. The section MUST show the current Stripe account status (not_connected, pending, active, restricted) and provide a "Connect to Stripe" button that initiates the Express onboarding flow via `POST /api/stripe/onboard`.

#### Scenario: Artist sees onboarding prompt
- **WHEN** an artist visits the dashboard and has no Stripe account connected
- **THEN** the system displays a Stripe onboarding card with status "Not Connected" and a "Connect to Stripe" button

#### Scenario: Artist initiates Stripe onboarding
- **WHEN** the artist clicks "Connect to Stripe"
- **THEN** the system calls `POST /api/stripe/onboard` and redirects the artist to the Stripe Express onboarding URL

#### Scenario: Artist returns from Stripe onboarding
- **WHEN** the artist is redirected back to `/api/stripe/onboard/complete`
- **THEN** the system updates the Stripe status display and shows a success or pending message

#### Scenario: Artist has active Stripe account
- **WHEN** an artist visits the dashboard and has an active Stripe account
- **THEN** the system displays "Stripe Connected" status with a green indicator

### Requirement: Checkout flow with Stripe Elements
The system SHALL render a Stripe Elements card input on the auction page when a buyer initiates a purchase. The checkout MUST create a PaymentIntent via the backend and confirm it client-side using Stripe.js.

#### Scenario: Buyer initiates purchase on fixed-price auction
- **WHEN** a buyer clicks "Buy Now" on a fixed-price auction
- **THEN** the system displays a Stripe Elements card input form with the price amount

#### Scenario: Buyer completes payment
- **WHEN** the buyer submits valid card details
- **THEN** the system creates a PaymentIntent, confirms it via Stripe.js, and displays a success confirmation

#### Scenario: Payment fails
- **WHEN** the buyer submits a card that is declined
- **THEN** the system displays the error message from Stripe and allows the buyer to retry

#### Scenario: Buyer wins timed auction and pays
- **WHEN** a timed auction ends and the buyer is the highest bidder
- **THEN** the system displays a "Complete Purchase" prompt with Stripe Elements

### Requirement: Payment history in dashboard
The system SHALL display a payment history table in the artist dashboard showing all transactions from `GET /api/payments`. The table MUST show date, artwork title, buyer, amount, and status (pending, authorized, captured, completed, disputed).

#### Scenario: Artist views payment history
- **WHEN** an artist navigates to the Payments tab in the dashboard
- **THEN** the system displays a table of all payments sorted by date descending

#### Scenario: No payments exist
- **WHEN** an artist has no payment history
- **THEN** the system displays an empty state message

### Requirement: Mock payment flow
The system SHALL render payment UI components with mock data when Stripe keys are not configured or the backend is unavailable. Mock mode MUST simulate the full checkout flow with a delay.

#### Scenario: Dev mode without Stripe keys
- **WHEN** the app runs in dev mode without VITE_STRIPE_PUBLISHABLE_KEY set
- **THEN** payment UI renders with a "Test Mode" indicator and simulates successful payments
