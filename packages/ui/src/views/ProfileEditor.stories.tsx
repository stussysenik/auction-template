import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import { ProfileEditor } from './ProfileEditor';

// ── Mock data ─────────────────────────────────────────────────────────────────

/** Authenticated user returned by GET /auth/me */
const MOCK_USER = {
  id: 1,
  email: 'mira@example.com',
  role: 'artist',
  artist: { id: 10, name: 'Mira Volkov' },
};

/** Artist profile returned by GET /api/artists/10 */
const MOCK_PROFILE = {
  id: 10,
  name: 'Mira Volkov',
  bio: "Moscow-born, Berlin-based. Volkov's work explores the tension between mortality and power through neo-baroque digital painting. Her pieces have been exhibited at the Hamburger Bahnhof and the Venice Biennale.",
  nationality: 'DE',
  profile_image_url: 'https://placehold.co/120x120/f0f0f0/333?text=MV',
  stripe_connect_status: 'active',
};

const MOCK_PROFILE_MINIMAL = {
  id: 10,
  name: 'New Artist',
  bio: null,
  nationality: null,
  profile_image_url: null,
  stripe_connect_status: null,
};

// ── Fetch mock helper ─────────────────────────────────────────────────────────

type FetchRoutes = Record<string, unknown>;

/**
 * Routes URL substrings to canned JSON responses.
 * Falls through to the real fetch for unmatched URLs.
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

// ── Meta ──────────────────────────────────────────────────────────────────────

const meta: Meta<typeof ProfileEditor> = {
  title: 'Views/ProfileEditor',
  component: ProfileEditor,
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
 * Default: form pre-filled with a complete artist profile.
 * Name, bio (with character counter), nationality, and profile image URL
 * are all populated from the mock API response.
 */
export const Default: Story = {
  decorators: [
    buildFetchMock({
      '/auth/me': MOCK_USER,
      'localhost:3000/auth/me': MOCK_USER,
      '/api/artists/10': MOCK_PROFILE,
    }),
  ],
};

/**
 * Minimal profile: name only, all optional fields empty.
 * Demonstrates the form with no bio, no nationality, and no image URL.
 */
export const MinimalProfile: Story = {
  decorators: [
    buildFetchMock({
      '/auth/me': MOCK_USER,
      'localhost:3000/auth/me': MOCK_USER,
      '/api/artists/10': MOCK_PROFILE_MINIMAL,
    }),
  ],
};

/**
 * Success state: simulates the "Profile updated" confirmation banner.
 *
 * We mock both the GET (to load form data) and the PATCH (to return a
 * successful save response). The banner appears after the user clicks
 * "Save changes" — in this story, trigger it manually in the canvas.
 *
 * The PATCH response returns the same profile so the form repopulates.
 */
export const WithSuccessBanner: Story = {
  decorators: [
    buildFetchMock({
      '/auth/me': MOCK_USER,
      'localhost:3000/auth/me': MOCK_USER,
      '/api/artists/10': MOCK_PROFILE,
    }),
    (Story) => (
      <div>
        <p
          style={{
            marginBottom: '1rem',
            fontSize: '0.8125rem',
            color: 'var(--color-text-2, #888)',
            fontStyle: 'italic',
          }}
        >
          Click "Save changes" to trigger the success banner. The PATCH is
          intercepted by the fetch mock and returns a 200 response.
        </p>
        <Story />
      </div>
    ),
  ],
};

/**
 * Loading state: both /auth/me and /api/artists/10 never resolve.
 * Renders the full-page loading indicator.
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

/**
 * No artist profile: user is authenticated but has no linked artist record.
 * Renders the "No artist profile found for your account" message.
 */
export const NoArtistProfile: Story = {
  decorators: [
    buildFetchMock({
      '/auth/me': { id: 1, email: 'user@example.com', role: 'buyer', artist: null },
      'localhost:3000/auth/me': { id: 1, email: 'user@example.com', role: 'buyer', artist: null },
    }),
  ],
};
