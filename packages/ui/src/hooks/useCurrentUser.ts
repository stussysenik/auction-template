import { useState, useEffect } from 'react';
import { api } from '../lib/api';

interface Artist {
  id: number;
  name: string;
}

export interface CurrentUser {
  id: number;
  email: string;
  role: string;
  artist: Artist | null;
}

interface UseCurrentUserReturn {
  user: CurrentUser | null;
  loading: boolean;
  error: string | null;
}

/**
 * Mock admin user returned in Vite dev mode when the Rails backend is
 * unreachable. Lets /admin and /dashboard routes work without a running API.
 */
const DEV_USER: CurrentUser = {
  id: 0,
  email: 'dev@mlscstudio.com',
  role: 'admin',
  artist: { id: 1, name: 'MillerScottie' },
};

/**
 * Module-level cache so multiple components calling this hook share a single
 * fetch per session. Once resolved, the result is reused without re-fetching.
 */
let cachedUser: CurrentUser | null | undefined = undefined;
let fetchPromise: Promise<CurrentUser | null> | null = null;

function fetchCurrentUser(): Promise<CurrentUser | null> {
  if (fetchPromise) return fetchPromise;

  fetchPromise = api.me()
    .then((data) => {
      cachedUser = data as CurrentUser;
      return cachedUser;
    })
    .catch(() => {
      // 401 or network error — fall back to a mock admin user in dev mode
      // or when ?demo=true is in the URL (for production demos without Rails).
      const isDemo = import.meta.env.DEV || new URLSearchParams(window.location.search).has('demo');
      cachedUser = isDemo ? DEV_USER : null;
      return cachedUser;
    });

  return fetchPromise;
}

/**
 * Returns the currently authenticated user for the session.
 *
 * Fetches GET /auth/me once per session and caches the result at module scope,
 * so repeated calls across components do not trigger additional requests.
 *
 * Returns:
 *   - loading: true while the request is in flight
 *   - user: the user object if authenticated, null if not
 *   - error: null (errors are silently treated as unauthenticated)
 */
export function useCurrentUser(): UseCurrentUserReturn {
  const [user, setUser] = useState<CurrentUser | null>(
    cachedUser !== undefined ? cachedUser : null
  );
  const [loading, setLoading] = useState(cachedUser === undefined);
  const [error] = useState<string | null>(null);

  useEffect(() => {
    // Already resolved from cache — nothing to do
    if (cachedUser !== undefined) return;

    fetchCurrentUser().then((resolved) => {
      setUser(resolved);
      setLoading(false);
    });
  }, []);

  return { user, loading, error };
}
