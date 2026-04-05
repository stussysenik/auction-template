import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import { DashboardOverview } from './DashboardOverview';

// ── Mock data ─────────────────────────────────────────────────────────────────

const MOCK_DASHBOARD_DATA = {
  active_listings_count: 4,
  ongoing_auctions_count: 2,
  total_revenue_cents: 1_250_000, // $12,500.00
  sales_total: 7,
  sales_page: 1,
  sales_per_page: 5,
  pending_payouts: [],
  sales_history: [
    {
      id: 1,
      amount_cents: 420_000,
      currency: 'USD',
      status: 'completed',
      created_at: new Date(Date.now() - 0).toISOString(), // today
      artwork: { id: 1, title: 'Skull & Crown' },
    },
    {
      id: 2,
      amount_cents: 185_000,
      currency: 'USD',
      status: 'completed',
      created_at: new Date(Date.now() - 86_400_000).toISOString(), // yesterday
      artwork: { id: 2, title: 'Boxing Angel' },
    },
    {
      id: 3,
      amount_cents: 560_000,
      currency: 'USD',
      status: 'completed',
      created_at: new Date(Date.now() - 3 * 86_400_000).toISOString(), // 3 days ago
      artwork: { id: 3, title: 'Liberty Figure' },
    },
    {
      id: 4,
      amount_cents: 290_000,
      currency: 'USD',
      status: 'completed',
      created_at: new Date(Date.now() - 10 * 86_400_000).toISOString(), // 10 days ago
      artwork: { id: 4, title: 'Portrait in Colour' },
    },
  ],
};

const MOCK_EMPTY_DATA = {
  active_listings_count: 0,
  ongoing_auctions_count: 0,
  total_revenue_cents: 0,
  sales_total: 0,
  sales_page: 1,
  sales_per_page: 5,
  pending_payouts: [],
  sales_history: [],
};

// ── Fetch mock decorator ──────────────────────────────────────────────────────

/**
 * Intercepts window.fetch for the duration of a story.
 * Returns the provided data for any /api/dashboard request;
 * passes everything else through to the real fetch.
 */
function withMockFetch(data: Record<string, unknown>) {
  return (Story: React.ComponentType) => {
    const originalFetch = window.fetch;

    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (url.includes('/api/dashboard')) {
        return new Response(JSON.stringify(data), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return originalFetch(input, init);
    };

    const result = <Story />;
    // Restore after render (sync cleanup — async fetches already started)
    window.fetch = originalFetch;
    return result;
  };
}

// ── Meta ──────────────────────────────────────────────────────────────────────

const meta: Meta<typeof DashboardOverview> = {
  title: 'Views/DashboardOverview',
  component: DashboardOverview,
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

// ── Stories ───────────────────────────────────────────────────────────────────

/**
 * Loaded state: four stats plus four recent sales.
 * The fetch mock resolves immediately so no skeleton appears.
 */
export const Default: Story = {
  decorators: [withMockFetch(MOCK_DASHBOARD_DATA)],
};

/**
 * Empty state: all stats are zero, sales list shows the "No sales yet" call-to-action.
 */
export const Empty: Story = {
  decorators: [withMockFetch(MOCK_EMPTY_DATA)],
};

/**
 * Loading skeleton: the fetch never resolves, so the component stays in its
 * skeleton state forever — useful for visual QA of loading UI.
 */
export const Loading: Story = {
  decorators: [
    (Story) => {
      const originalFetch = window.fetch;
      // Return a promise that never resolves to hold the loading state.
      window.fetch = async () => new Promise(() => {});
      const result = (
        <MemoryRouter>
          <Story />
        </MemoryRouter>
      );
      window.fetch = originalFetch;
      return result;
    },
  ],
};
