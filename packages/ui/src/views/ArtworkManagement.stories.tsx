import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import { ArtworkManagement } from './ArtworkManagement';

// ── Mock data ─────────────────────────────────────────────────────────────────

/** Authenticated artist user returned by GET /auth/me */
const MOCK_USER = {
  id: 1,
  email: 'mira@example.com',
  role: 'artist',
  artist: { id: 10, name: 'Mira Volkov' },
};

/** Artworks in multiple statuses returned by GET /api/artworks?artist_id=10 */
const MOCK_ARTWORKS = [
  {
    id: 1,
    title: 'Skull & Crown',
    status: 'listed',
    starting_price_cents: 420_000,
    medium: 'Digital painting',
    auction_mode: 'timed',
    artwork_images: [
      { id: 1, url: 'https://placehold.co/80x80/f0f0f0/333?text=Art', position: 0, alt_text: '' },
    ],
  },
  {
    id: 2,
    title: 'Boxing Angel',
    status: 'draft',
    starting_price_cents: 185_000,
    medium: 'Oil on canvas',
    auction_mode: 'timed',
    artwork_images: [],
  },
  {
    id: 3,
    title: 'Liberty Figure',
    status: 'sold',
    starting_price_cents: 560_000,
    medium: 'Mixed media',
    auction_mode: 'open_bidding',
    artwork_images: [
      { id: 3, url: 'https://placehold.co/80x80/e0e0e0/333?text=Sold', position: 0, alt_text: '' },
    ],
  },
  {
    id: 4,
    title: 'Portrait in Colour',
    status: 'draft',
    starting_price_cents: 290_000,
    medium: 'Oil on linen',
    auction_mode: 'fixed_price',
    artwork_images: [],
  },
  {
    id: 5,
    title: 'Still Life with Bottles',
    status: 'archived',
    starting_price_cents: 110_000,
    medium: 'Archival print',
    auction_mode: 'fixed_price',
    artwork_images: [],
  },
];

// ── Fetch mock helpers ────────────────────────────────────────────────────────

type FetchRoutes = Record<string, unknown>;

/**
 * Creates a fetch mock that routes URL substrings to canned JSON responses.
 * Any URL not matched is forwarded to the real fetch.
 */
function buildFetchMock(routes: FetchRoutes) {
  return (Story: React.ComponentType) => {
    const originalFetch = window.fetch;

    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const url =
        typeof input === 'string'
          ? input
          : input instanceof URL
            ? input.href
            : (input as Request).url;

      for (const [pattern, data] of Object.entries(routes)) {
        if (url.includes(pattern)) {
          return new Response(JSON.stringify(data), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }
      }
      return originalFetch(input, init);
    };

    const result = <Story />;
    window.fetch = originalFetch;
    return result;
  };
}

/** Resets useCurrentUser's module-level cache so each story starts fresh. */
function resetUserCache() {
  // The hook uses module-scope vars — we can force a fresh fetch by ensuring
  // our mock answers /auth/me before the cached value is set.
  // Because Storybook hot-reloads modules between stories, the cache resets
  // naturally in most cases. The mock below covers cold-load as well.
}
void resetUserCache; // suppress unused warning

// ── Meta ──────────────────────────────────────────────────────────────────────

const meta: Meta<typeof ArtworkManagement> = {
  title: 'Views/ArtworkManagement',
  component: ArtworkManagement,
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
 * Default: artworks in multiple statuses — draft, listed, sold, archived.
 * Demonstrates the filter bar and all row variants.
 */
export const Default: Story = {
  decorators: [
    buildFetchMock({
      '/auth/me': MOCK_USER,
      'localhost:3000/auth/me': MOCK_USER,
      '/api/artworks': MOCK_ARTWORKS,
    }),
  ],
};

/**
 * Empty state: artist has no artworks yet.
 * Shows the "No artworks yet. Create your first listing" call-to-action.
 */
export const Empty: Story = {
  decorators: [
    buildFetchMock({
      '/auth/me': MOCK_USER,
      'localhost:3000/auth/me': MOCK_USER,
      '/api/artworks': [],
    }),
  ],
};

/**
 * Loading skeleton: fetch never resolves.
 * Useful for visual QA of the skeleton row layout.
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
