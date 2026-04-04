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
      // 401 or network error — treat as unauthenticated
      cachedUser = null;
      return null;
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
