import { test, expect } from '@playwright/test';

/**
 * Payment Flow E2E Tests (Stub)
 *
 * These tests will exercise the Stripe-powered payment flow in test mode.
 * Currently stubbed — full implementation requires:
 *   - Stripe test-mode API keys in environment
 *   - A seeded auction that has ended with a winning bid
 *   - The payment/checkout page to be built
 *
 * @see https://docs.stripe.com/testing for Stripe test card numbers
 */
test.describe('Payment Flow', () => {
  test.skip('winning bidder sees payment prompt after auction ends', async ({ page }) => {
    // TODO: Seed an auction that has ended with the test user as winner
    await page.goto('/payment/1');
    await expect(page.locator('[data-testid="payment-summary"]')).toBeVisible();
  });

  test.skip('Stripe checkout loads with correct amount', async ({ page }) => {
    // TODO: Navigate to payment page for a won auction
    await page.goto('/payment/1');

    // Stripe Elements iframe should mount
    await expect(page.frameLocator('iframe[name*="stripe"]').locator('input')).toBeVisible({
      timeout: 10000,
    });
  });

  test.skip('test card 4242 completes payment successfully', async ({ page }) => {
    // TODO: Fill Stripe test card and submit
    // Test card: 4242 4242 4242 4242, any future date, any CVC
    await page.goto('/payment/1');
    await expect(page.locator('[data-testid="payment-success"]')).toBeVisible({
      timeout: 15000,
    });
  });

  test.skip('declined card shows error message', async ({ page }) => {
    // TODO: Use Stripe test card that declines: 4000 0000 0000 0002
    await page.goto('/payment/1');
    await expect(page.locator('[data-testid="payment-error"]')).toBeVisible();
  });

  test.skip('payment receipt is accessible after successful payment', async ({ page }) => {
    // TODO: After successful payment, receipt page should be reachable
    await page.goto('/receipt/1');
    await expect(page.locator('[data-testid="receipt-details"]')).toBeVisible();
  });
});
