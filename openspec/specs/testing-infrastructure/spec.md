# testing-infrastructure

End-to-end testing, component testing, visual regression, and automated release pipeline. Covers Playwright E2E with Page Object Model pattern, Cypress component tests for isolated React component verification, Storybook visual regression via Chromatic, semantic-release for conventional-commit-driven versioning, and GitHub Actions CI/CD orchestrating all checks on every pull request.

**Capability**: `testing-infrastructure`
**Service**: Cross-cutting (all services)
**Dependencies**: Playwright, Cypress, Storybook, Chromatic, semantic-release, GitHub Actions

---

## ADDED Requirements

### Requirement: Playwright E2E Tests

The system SHALL maintain Playwright end-to-end tests covering all critical user flows using the Page Object Model (POM) pattern. Each page or major view in the application MUST have a corresponding page object class encapsulating its selectors and interaction methods. Test files MUST NOT contain raw selectors — all element access flows through page objects. Tests SHALL run against a fully integrated environment (Rails + Phoenix + React + PostgreSQL) using Docker Compose.

#### Scenario: Buyer can browse and bid

- **WHEN** the Playwright E2E suite executes the buyer browsing flow
- **THEN** the test SHALL navigate to the storefront, verify the gallery grid renders with at least one artwork, click into an artwork detail page, verify metadata displays correctly, join an active timed auction, place a valid bid, and verify the bid appears in the live bid feed — all orchestrated through `StorefrontPage`, `ArtworkDetailPage`, and `AuctionRoomPage` page objects.

#### Scenario: Artist can list artwork

- **WHEN** the Playwright E2E suite executes the artist listing flow
- **THEN** the test SHALL authenticate as an artist via magic link, navigate to the artist dashboard, create a new artwork listing with all required fields, upload at least one image, select a timed auction mode, publish the listing, and verify it appears on the public storefront — all orchestrated through `DashboardPage`, `ArtworkFormPage`, and `StorefrontPage` page objects.

#### Scenario: Payment flow completes

- **WHEN** the Playwright E2E suite executes the payment flow
- **THEN** the test SHALL simulate a completed auction with a winning bidder, navigate the winner through the checkout process using Stripe test mode, verify the payment intent is created, confirm the payment succeeds, and verify the auction transitions to `settled` state — using `CheckoutPage` and `AuctionRoomPage` page objects with Stripe test card numbers.

#### Scenario: Auction lifecycle tested end-to-end

- **WHEN** the Playwright E2E suite executes the full auction lifecycle test
- **THEN** the test SHALL create an artwork listing as an artist, publish it with timed auction mode, join as a buyer and place bids, verify anti-snipe extension triggers when bidding in the final 30 seconds, let the auction close, verify the winner is declared, complete payment, and verify the artist dashboard reflects the sale — covering the complete lifecycle from listing to settlement.

---

### Requirement: Cypress Component Tests

The system SHALL maintain Cypress component tests for all React UI components, testing each component in isolation with mocked props and dependencies. Each component in the `src/components/` directory MUST have a corresponding `.cy.tsx` test file. Component tests MUST verify rendering, user interaction, prop variations, and accessibility basics (focusable elements are reachable via keyboard).

#### Scenario: Gallery grid renders

- **WHEN** the Cypress component test suite mounts the `GalleryGrid` component with a mock array of artwork data
- **THEN** the test SHALL verify the correct number of artwork cards render, each card displays the thumbnail image and artwork title, the grid layout responds to viewport resizing (1 column at 375px, 2 at 768px, 3+ at 1280px), and clicking a card triggers the expected navigation callback.

#### Scenario: Auction room updates

- **WHEN** the Cypress component test suite mounts the `AuctionRoom` component with a mock WebSocket provider emitting bid events
- **THEN** the test SHALL verify the current price updates when a `bid:new` event is received, the bid history list prepends the new bid, the countdown timer (for timed auctions) reflects the correct remaining time, and the anti-snipe extension message displays when an `auction:extended` event is received.

#### Scenario: Bid form validates

- **WHEN** the Cypress component test suite mounts the `BidForm` component with a `currentPrice` of 10000 (cents) and a `minimumIncrement` of 500 (cents)
- **THEN** the test SHALL verify that submitting a bid below the minimum (e.g., 10200) displays a validation error, submitting a valid bid (e.g., 10500) calls the `onSubmit` callback with the correct amount, the submit button is disabled while a bid is in flight, and the form clears after a successful submission.

#### Scenario: Skeleton loading displays

- **WHEN** the Cypress component test suite mounts any component that supports a loading state (e.g., `GalleryGrid`, `ArtworkDetail`, `AuctionRoom`) with `isLoading: true`
- **THEN** the test SHALL verify that Boneyard skeleton placeholders render in place of content, the skeleton elements match the approximate dimensions of the content they replace, the skeleton animation (pulse or shimmer) is active, and no real content text is visible during the loading state.

---

### Requirement: Storybook Visual Regression

The system SHALL run visual regression tests against all Storybook stories using Chromatic or an equivalent visual testing service. Every story registered in Storybook MUST be captured as a baseline screenshot. On every pull request, the system SHALL compare current story renders against the approved baseline and flag visual differences exceeding a 0.1% pixel threshold.

#### Scenario: Visual diff detected on component change

- **WHEN** a pull request modifies a component's styles, markup, or token usage and the Storybook visual regression suite runs
- **THEN** the system SHALL detect pixel differences in the affected component's stories, generate a side-by-side diff view, mark the Chromatic check as "changes detected" (not failed), and require a team member to approve or reject the visual changes before the PR can merge.

#### Scenario: No regression on unrelated changes

- **WHEN** a pull request modifies only backend logic, test files, or documentation without touching any component code or design tokens
- **THEN** the Storybook visual regression suite SHALL report zero visual differences across all stories, and the Chromatic check SHALL pass automatically without requiring manual review.

#### Scenario: Baseline updated on approval

- **WHEN** a reviewer approves detected visual changes in Chromatic
- **THEN** the system SHALL update the baseline screenshots to reflect the approved state, subsequent PRs SHALL compare against the new baseline, and the approval decision SHALL be recorded with the reviewer's identity and timestamp for audit purposes.

---

### Requirement: Semantic Release

The system SHALL use semantic-release for fully automated version management based on conventional commit messages. Version numbers MUST follow Semantic Versioning 2.0.0 (MAJOR.MINOR.PATCH). The system SHALL parse commit messages from the last release tag to HEAD to determine the next version bump. A CHANGELOG.md file MUST be generated and updated on every release.

#### Scenario: feat commit bumps minor

- **WHEN** the semantic-release process runs on the `main` branch and the commit history since the last release contains one or more commits with the `feat:` prefix (and no commits with a `BREAKING CHANGE` footer)
- **THEN** the system SHALL increment the MINOR version (e.g., 1.2.0 to 1.3.0), create a git tag with the new version, update CHANGELOG.md with the new features grouped under the version heading, and publish the release to GitHub Releases.

#### Scenario: fix commit bumps patch

- **WHEN** the semantic-release process runs on the `main` branch and the commit history since the last release contains only commits with the `fix:` prefix (no `feat:` or `BREAKING CHANGE`)
- **THEN** the system SHALL increment the PATCH version (e.g., 1.3.0 to 1.3.1), create a git tag, update CHANGELOG.md with the fixes grouped under the version heading, and publish the release to GitHub Releases.

#### Scenario: breaking change bumps major

- **WHEN** the semantic-release process runs on the `main` branch and the commit history since the last release contains one or more commits with a `BREAKING CHANGE:` footer in the commit body (regardless of the commit type prefix)
- **THEN** the system SHALL increment the MAJOR version (e.g., 1.3.1 to 2.0.0), create a git tag, update CHANGELOG.md with the breaking changes prominently listed under a "BREAKING CHANGES" section, and publish the release to GitHub Releases.

#### Scenario: CHANGELOG generated

- **WHEN** any semantic-release version bump occurs (patch, minor, or major)
- **THEN** the system SHALL prepend a new section to CHANGELOG.md containing: the version number, release date in ISO 8601 format, grouped commit entries (Features, Bug Fixes, Breaking Changes as applicable), and each entry SHALL include the commit's short description and a link to the commit hash.

---

### Requirement: CI/CD Pipeline

The system SHALL run all automated checks on every pull request via GitHub Actions. The pipeline MUST execute in the following order: type checking (`tsc --noEmit`), unit/component tests (Cypress), end-to-end tests (Playwright), Storybook build and visual regression (Chromatic), and linting (ESLint + Stylelint). A pull request MUST NOT be mergeable if any check fails. On merge to `main`, the pipeline SHALL additionally run the semantic-release process and trigger deployment.

#### Scenario: PR blocked on test failure

- **WHEN** a pull request is opened or updated and any pipeline step (type check, Cypress, Playwright, Storybook build, Chromatic, or lint) exits with a non-zero status code
- **THEN** GitHub SHALL mark the corresponding check as failed, the branch protection rule SHALL prevent merging the PR, and the PR status SHALL display which specific check(s) failed with links to the CI logs.

#### Scenario: All checks pass allows merge

- **WHEN** a pull request's CI pipeline completes and every check (type check, Cypress, Playwright, Storybook build, Chromatic, lint) exits with status code 0
- **THEN** GitHub SHALL mark all checks as passed, the merge button SHALL become enabled (subject to review approval requirements), and the PR status SHALL display a green "All checks passed" indicator.

#### Scenario: Deploy triggered on main merge

- **WHEN** a pull request is merged into the `main` branch and all CI checks have passed
- **THEN** the GitHub Actions pipeline SHALL run the semantic-release process to determine if a new version should be published, and if a new version is released, the pipeline SHALL trigger deployment to Railway (or the configured hosting provider), with the deployment status reported back to the GitHub commit as a deployment environment check.

---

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

---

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
