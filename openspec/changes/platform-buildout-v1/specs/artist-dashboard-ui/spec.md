## MODIFIED Requirements

### Requirement: Dashboard includes Stripe Connect section
The artist dashboard SHALL include a Stripe Connect onboarding section on the Overview page. The section MUST display the current Stripe account status and provide onboarding actions.

#### Scenario: Dashboard overview shows Stripe status
- **WHEN** an artist visits `/dashboard`
- **THEN** the overview page includes a "Payments" card showing Stripe connection status alongside the existing stat cards

### Requirement: Dashboard includes payment history tab
The artist dashboard sidebar SHALL include a "Payments" navigation link. The payments page MUST display transaction history in a table format.

#### Scenario: Artist navigates to payments
- **WHEN** an artist clicks "Payments" in the dashboard sidebar
- **THEN** the system navigates to `/dashboard/payments` and displays the payment history table

### Requirement: Dashboard mock data for all sections
The dashboard SHALL display mock data for stat cards, artwork lists, and payment history when the API is unavailable. Mock data MUST use realistic MillerScottie content.

#### Scenario: Full dashboard renders in dev mode
- **WHEN** an artist visits `/dashboard` in dev mode without Rails
- **THEN** all sections (stats, recent artworks, Stripe status, payment history) display with mock data
