const RAILS_URL = import.meta.env.VITE_RAILS_URL || 'http://localhost:3000';
const PHOENIX_WS = import.meta.env.VITE_PHOENIX_WS || 'ws://localhost:4000/socket/websocket';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${RAILS_URL}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);
  return res.json() as Promise<T>;
}

export const api = {
  // Auth
  login: (email: string) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email }) }),
  verify: (token: string) => request(`/auth/verify?token=${token}`),
  me: () => request('/auth/me'),
  logout: () => request('/auth/logout', { method: 'DELETE' }),

  // Artworks
  artworks: {
    list: () => request('/api/artworks'),
    get: (id: number) => request(`/api/artworks/${id}`),
    create: (data: Record<string, unknown>) =>
      request('/api/artworks', {
        method: 'POST',
        body: JSON.stringify({ artwork: data }),
      }),
  },

  // Artists
  artists: {
    list: () => request('/api/artists'),
    get: (id: number | string) => request(`/api/artists/${id}`),
  },

  // Auctions
  auctions: {
    list: () => request('/api/auctions'),
    get: (id: number) => request(`/api/auctions/${id}`),
  },

  // Colors
  colors: (artworkId: number) => request(`/api/artworks/${artworkId}/colors`),

  // Stripe / Payments
  stripe: {
    /** Start Stripe Connect onboarding — returns { url: string } for redirect */
    onboard: () =>
      request<{ url: string }>('/api/stripe/onboard', { method: 'POST' }),
    /** Check return from Stripe onboarding */
    onboardComplete: () => request<{ status: string }>('/api/stripe/onboard/complete'),
  },

  payments: {
    /** Fetch payment history for the current artist */
    list: () => request<unknown[]>('/api/payments'),
    /** Create a PaymentIntent for a given auction */
    createIntent: (auctionId: number) =>
      request<{ client_secret: string }>(`/api/auctions/${auctionId}/payment_intent`, {
        method: 'POST',
      }),
  },

  // Phoenix WebSocket
  wsUrl: PHOENIX_WS,
};
