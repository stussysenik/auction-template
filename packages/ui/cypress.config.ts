import { defineConfig } from 'cypress';

/**
 * Cypress configuration for visual component testing.
 *
 * Uses Vite as the bundler so component tests share the same
 * build pipeline as the main app — no duplicate config drift.
 *
 * Component test files live next to the components they test
 * using the `*.cy.tsx` suffix.
 */
export default defineConfig({
  component: {
    devServer: {
      framework: 'react',
      bundler: 'vite',
    },
    specPattern: 'src/**/*.cy.{ts,tsx}',
  },
});
