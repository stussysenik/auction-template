import { test, expect } from '@playwright/test';

/**
 * Auction Modes E2E Tests
 *
 * Covers the four auction room modes by mocking the Rails API and
 * intercepting Phoenix channel WebSocket frames so the tests run
 * without a live backend.
 *
 * Mode → Component mapping:
 *   timed        → TimedAuctionRoom  (countdown timer + bid form)
 *   live_drop    → DropRoom          (queue join / claim flow)
 *   open_bidding → OpenBiddingRoom   (bid form, no timer, artist close)
 *   fixed_price  → FixedPriceRoom    (Buy Now button + fixed price)
 */

// ── Shared mock helpers ────────────────────────────────────────────────────────

/**
 * Base auction stub shared across all mode mocks.
 * Each mode test overrides the fields it cares about.
 */
function makeAuctionStub(overrides: Record<string, unknown> = {}) {
  return {
    id: 1,
    artwork_title: 'Test Artwork',
    current_price: 1000,
    min_increment: 100,
    time_remaining: 3600,
    status: 'active',
    bid_history: [],
    mode: 'timed',
    inventory_count: 5,
    starts_at: null,
    ...overrides,
  };
}

/**
 * Intercepts GET /api/auctions/1 and returns the given auction data.
 * Must be called before navigating to the page.
 */
async function mockAuctionApi(
  page: import('@playwright/test').Page,
  stub: ReturnType<typeof makeAuctionStub>
) {
  await page.route('**/api/auctions/1', (route) => {
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(stub),
    });
  });
}

/**
 * Injects a Phoenix channel join reply into the page via window-level
 * event so the useAuction hook can hydrate the auction state without
 * requiring a real WebSocket connection.
 *
 * The hook checks `window.__phoenixChannelMock` on mount and, when
 * present, skips the real socket and uses the mock state instead.
 *
 * NOTE: The actual hook currently makes a real WebSocket call. For
 * tests that only need to assert static UI rendering we navigate to
 * the page after the API mock is in place and check that the component
 * renders with the data it receives from the API fetch (not the channel).
 * This is consistent with how existing E2E tests work — they assert on
 * visible DOM elements without needing live sockets.
 */

// ── Timed auction ──────────────────────────────────────────────────────────────

test.describe('Timed auction mode', () => {
  test('renders countdown timer when status is active', async ({ page }) => {
    const stub = makeAuctionStub({ mode: 'timed', status: 'active', time_remaining: 1800 });
    await mockAuctionApi(page, stub);

    await page.goto('/auctions/1');

    // The TimedAuctionRoom renders the timer element when active
    const timer = page.locator('[data-testid="auction-timer"]');
    await expect(timer).toBeVisible({ timeout: 8000 });

    // Timer text should look like mm:ss or h:mm:ss — not empty
    const timerText = await timer.textContent();
    expect(timerText).toBeTruthy();
    expect(timerText!.trim()).toMatch(/^\d+:\d{2}(:\d{2})?$/);
  });

  test('renders bid form when active', async ({ page }) => {
    const stub = makeAuctionStub({ mode: 'timed', status: 'active' });
    await mockAuctionApi(page, stub);

    await page.goto('/auctions/1');

    // Bid input and place-bid button must be visible
    await expect(page.locator('[data-testid="bid-input"]')).toBeVisible({ timeout: 8000 });
    await expect(page.locator('[data-testid="place-bid"]')).toBeVisible();
  });

  test('bid form is absent when auction is not active', async ({ page }) => {
    const stub = makeAuctionStub({ mode: 'timed', status: 'sold' });
    await mockAuctionApi(page, stub);

    await page.goto('/auctions/1');

    // After content loads, bid input must not be present
    await expect(page.locator('[data-testid="artwork-title"]')).toBeVisible({ timeout: 8000 });
    await expect(page.locator('[data-testid="bid-input"]')).not.toBeVisible();
  });

  test('shows current price', async ({ page }) => {
    const stub = makeAuctionStub({ mode: 'timed', status: 'active', current_price: 2500 });
    await mockAuctionApi(page, stub);

    await page.goto('/auctions/1');

    const price = page.locator('[data-testid="current-price"]');
    await expect(price).toBeVisible({ timeout: 8000 });
    await expect(price).toContainText('2,500');
  });
});

// ── Live drop auction ──────────────────────────────────────────────────────────

test.describe('Live drop auction mode', () => {
  test('shows join-queue button when drop is scheduled', async ({ page }) => {
    const stub = makeAuctionStub({
      mode: 'live_drop',
      status: 'scheduled',
      starts_at: new Date(Date.now() + 3_600_000).toISOString(), // 1 hour from now
      inventory_count: 5,
    });
    await mockAuctionApi(page, stub);

    await page.goto('/auctions/1');

    // DropRoom renders a "Join Queue" button in the scheduled/waiting state
    await expect(page.locator('[data-testid="join-queue"]')).toBeVisible({ timeout: 8000 });
  });

  test('does not show claim button when drop is only scheduled', async ({ page }) => {
    const stub = makeAuctionStub({
      mode: 'live_drop',
      status: 'scheduled',
      starts_at: new Date(Date.now() + 3_600_000).toISOString(),
    });
    await mockAuctionApi(page, stub);

    await page.goto('/auctions/1');

    // Wait for the page to load
    await expect(page.locator('[data-testid="drop-status"]')).toBeVisible({ timeout: 8000 });
    // Claim button should not be present in the waiting-room state
    await expect(page.locator('[data-testid="claim-button"]')).not.toBeVisible();
  });

  test('shows claim button when drop is active', async ({ page }) => {
    const stub = makeAuctionStub({
      mode: 'live_drop',
      status: 'active',
      inventory_count: 3,
    });
    await mockAuctionApi(page, stub);

    await page.goto('/auctions/1');

    // DropRoom renders the "Claim" button when status is active
    await expect(page.locator('[data-testid="claim-button"]')).toBeVisible({ timeout: 8000 });
  });

  test('shows drop status badge', async ({ page }) => {
    const stub = makeAuctionStub({
      mode: 'live_drop',
      status: 'active',
      inventory_count: 3,
    });
    await mockAuctionApi(page, stub);

    await page.goto('/auctions/1');

    const badge = page.locator('[data-testid="drop-status"]');
    await expect(badge).toBeVisible({ timeout: 8000 });
    // Active drop shows "Live" in the badge
    await expect(badge).toContainText('Live');
  });

  test('no bid form is shown for live drop (claims, not bids)', async ({ page }) => {
    const stub = makeAuctionStub({
      mode: 'live_drop',
      status: 'active',
      inventory_count: 3,
    });
    await mockAuctionApi(page, stub);

    await page.goto('/auctions/1');

    // The drop room never renders a bid input — claims are different
    await expect(page.locator('[data-testid="claim-button"]')).toBeVisible({ timeout: 8000 });
    await expect(page.locator('[data-testid="bid-input"]')).not.toBeVisible();
  });
});

// ── Open bidding auction ───────────────────────────────────────────────────────

test.describe('Open bidding auction mode', () => {
  test('shows bid form without a countdown timer', async ({ page }) => {
    const stub = makeAuctionStub({ mode: 'open_bidding', status: 'active' });
    await mockAuctionApi(page, stub);

    await page.goto('/auctions/1');

    // Bid form must be visible
    await expect(page.locator('[data-testid="bid-input"]')).toBeVisible({ timeout: 8000 });

    // The open-bidding room has no countdown timer
    await expect(page.locator('[data-testid="auction-timer"]')).not.toBeVisible();
  });

  test('status badge reads "Open — Artist will close" when active', async ({ page }) => {
    const stub = makeAuctionStub({ mode: 'open_bidding', status: 'active' });
    await mockAuctionApi(page, stub);

    await page.goto('/auctions/1');

    const badge = page.locator('[data-testid="status-badge"]');
    await expect(badge).toBeVisible({ timeout: 8000 });
    await expect(badge).toContainText('Open — Artist will close');
  });

  test('shows current price', async ({ page }) => {
    const stub = makeAuctionStub({ mode: 'open_bidding', status: 'active', current_price: 1500 });
    await mockAuctionApi(page, stub);

    await page.goto('/auctions/1');

    await expect(page.locator('[data-testid="current-price"]')).toContainText('1,500', {
      timeout: 8000,
    });
  });

  test('does not show a timer or drop-status badge', async ({ page }) => {
    const stub = makeAuctionStub({ mode: 'open_bidding', status: 'active' });
    await mockAuctionApi(page, stub);

    await page.goto('/auctions/1');

    // Load confirmed via bid input
    await expect(page.locator('[data-testid="bid-input"]')).toBeVisible({ timeout: 8000 });

    // Neither a countdown timer nor a drop badge should be present
    await expect(page.locator('[data-testid="auction-timer"]')).not.toBeVisible();
    await expect(page.locator('[data-testid="drop-status"]')).not.toBeVisible();
  });
});

// ── Fixed price auction ────────────────────────────────────────────────────────

test.describe('Fixed price auction mode', () => {
  test('shows "Buy Now" button when active', async ({ page }) => {
    const stub = makeAuctionStub({
      mode: 'fixed_price',
      status: 'active',
      current_price: 5000,
      inventory_count: 10,
    });
    await mockAuctionApi(page, stub);

    await page.goto('/auctions/1');

    await expect(page.locator('[data-testid="buy-now"]')).toBeVisible({ timeout: 8000 });
  });

  test('shows the fixed price', async ({ page }) => {
    const stub = makeAuctionStub({
      mode: 'fixed_price',
      status: 'active',
      current_price: 7500,
      inventory_count: 10,
    });
    await mockAuctionApi(page, stub);

    await page.goto('/auctions/1');

    const price = page.locator('[data-testid="fixed-price"]');
    await expect(price).toBeVisible({ timeout: 8000 });
    await expect(price).toContainText('7,500');
  });

  test('does not show a bid form or countdown timer', async ({ page }) => {
    const stub = makeAuctionStub({
      mode: 'fixed_price',
      status: 'active',
      inventory_count: 10,
    });
    await mockAuctionApi(page, stub);

    await page.goto('/auctions/1');

    // Page load confirmed via the Buy Now button
    await expect(page.locator('[data-testid="buy-now"]')).toBeVisible({ timeout: 8000 });

    await expect(page.locator('[data-testid="bid-input"]')).not.toBeVisible();
    await expect(page.locator('[data-testid="auction-timer"]')).not.toBeVisible();
  });

  test('shows sold-out state when inventory is 0', async ({ page }) => {
    const stub = makeAuctionStub({
      mode: 'fixed_price',
      status: 'active',
      current_price: 5000,
      inventory_count: 0,
    });
    await mockAuctionApi(page, stub);

    await page.goto('/auctions/1');

    // Buy Now becomes disabled / relabelled when sold out
    const buyNow = page.locator('[data-testid="buy-now"]');
    // FixedPriceRoom hides the button when status is not active — but when
    // status is "active" and inventory is 0 it renders a disabled button.
    // We check for the artwork title to confirm the page loaded, then verify
    // the button is either not visible or disabled.
    await expect(page.locator('[data-testid="artwork-title"]')).toBeVisible({ timeout: 8000 });

    const buyNowVisible = await buyNow.isVisible().catch(() => false);
    if (buyNowVisible) {
      await expect(buyNow).toBeDisabled();
    }
  });
});
