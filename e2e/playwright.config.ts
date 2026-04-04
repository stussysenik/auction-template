import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for the auction platform E2E tests.
 *
 * The webServer block starts the Vite dev server from packages/ui
 * before tests run, so no manual server startup is needed.
 *
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',

  /* Maximum time one test can run */
  timeout: 30_000,

  /* Fail the build on CI if you accidentally left test.only in the source */
  forbidOnly: !!process.env.CI,

  /* Retry once on CI to absorb flaky network hiccups */
  retries: process.env.CI ? 1 : 0,

  /* Parallel workers — single worker on CI for determinism */
  workers: process.env.CI ? 1 : undefined,

  /* Reporter — HTML locally, line summary on CI */
  reporter: process.env.CI ? 'list' : 'html',

  use: {
    baseURL: 'http://localhost:5173',

    /* Collect trace on first retry for easier debugging */
    trace: 'on-first-retry',

    /* Screenshot on failure */
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],

  /* Start the Vite dev server from packages/ui before running tests */
  webServer: {
    command: 'npm run dev',
    cwd: '../packages/ui',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
