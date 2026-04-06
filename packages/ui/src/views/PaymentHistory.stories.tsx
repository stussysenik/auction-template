import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import { PaymentHistory } from './PaymentHistory';

// ── Mock data ─────────────────────────────────────────────────────────────────

const MOCK_PAYMENTS = [
  {
    id: 1,
    artwork: { id: 1, title: 'Bangkok Transit' },
    buyer_email: 'collector_42@gmail.com',
    amount_cents: 500_000,
    status: 'payout_completed',
    payout_status: 'completed',
    created_at: '2026-03-15T14:00:00Z',
  },
  {
    id: 2,
    artwork: { id: 3, title: 'Portrait with Chain' },
    buyer_email: 'artlover_nyc@protonmail.com',
    amount_cents: 1_200_000,
    status: 'captured',
    payout_status: 'pending',
    created_at: '2026-03-12T11:30:00Z',
  },
  {
    id: 3,
    artwork: { id: 10, title: 'Golden Hour on Khao San' },
    buyer_email: 'tokyo_aesthete@icloud.com',
    amount_cents: 2_100_000,
    status: 'payout_completed',
    payout_status: 'completed',
    created_at: '2026-03-10T09:15:00Z',
  },
  {
    id: 4,
    artwork: { id: 16, title: 'The North Face Nuptse Canvas' },
    buyer_email: 'nova_arts@outlook.com',
    amount_cents: 1_600_000,
    status: 'payout_pending',
    payout_status: 'pending',
    created_at: '2026-03-08T17:45:00Z',
  },
  {
    id: 5,
    artwork: { id: 7, title: 'E11EVEN Vodka Bottle Art' },
    buyer_email: 'bangkok_buyer@hotmail.com',
    amount_cents: 550_000,
    status: 'payout_completed',
    payout_status: 'completed',
    created_at: '2026-02-28T16:00:00Z',
  },
  {
    id: 6,
    artwork: { id: 20, title: 'Songkran Splash — Water Festival' },
    buyer_email: 'the_curator@auction.house',
    amount_cents: 800_000,
    status: 'authorized',
    payout_status: 'not_applicable',
    created_at: '2026-04-04T22:10:00Z',
  },
  {
    id: 7,
    artwork: { id: 26, title: 'Palette Knife Sunset — Chao Phraya' },
    buyer_email: 'collector_42@gmail.com',
    amount_cents: 1_350_000,
    status: 'refunded',
    payout_status: 'not_applicable',
    created_at: '2026-04-02T14:30:00Z',
  },
];

// ── Fetch mock helpers ────────────────────────────────────────────────────────

function withMockPayments(data: unknown[]) {
  return (Story: React.ComponentType) => {
    const originalFetch = window.fetch;

    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (url.includes('/api/payments')) {
        return new Response(JSON.stringify(data), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return originalFetch(input, init);
    };

    const result = <Story />;
    window.fetch = originalFetch;
    return result;
  };
}

// ── Meta ──────────────────────────────────────────────────────────────────────

const meta: Meta<typeof PaymentHistory> = {
  title: 'Views/PaymentHistory',
  component: PaymentHistory,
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
 * Default: 7 payment records across all statuses — paid out, captured,
 * authorized, refunded, and payout pending.
 */
export const Default: Story = {
  decorators: [withMockPayments(MOCK_PAYMENTS)],
};

/**
 * Empty state: no payment records yet.
 * Shows the "No payments recorded yet" message.
 */
export const Empty: Story = {
  decorators: [withMockPayments([])],
};

/**
 * Loading skeleton: fetch never resolves.
 * Renders the skeleton rows for visual QA.
 */
export const Loading: Story = {
  decorators: [
    (Story) => {
      const originalFetch = window.fetch;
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
