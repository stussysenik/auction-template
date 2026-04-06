import { Navigate, useLocation } from 'react-router-dom';
import { useCurrentUser } from '../hooks/useCurrentUser';

interface RequireAuthProps {
  children: React.ReactNode;
}

/**
 * Guards a route behind authentication.
 *
 * - Loading: renders nothing while the session check is in flight
 * - Not authenticated (user is null): redirects to `/login` with the
 *   current location in state so LoginPage can redirect back after login
 * - Authenticated but no artist profile: shows a prompt to create one
 * - Authenticated artist: renders children
 */
export function RequireAuth({ children }: RequireAuthProps) {
  const { user, loading } = useCurrentUser();
  const location = useLocation();

  if (loading) return null;

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;

  if (!user.artist) {
    return (
      <p>
        Create an artist profile to access the dashboard.{' '}
        <a href="/artists/new">Get started</a>
      </p>
    );
  }

  return <>{children}</>;
}
