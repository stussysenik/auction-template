import { Navigate } from 'react-router-dom';
import { useCurrentUser } from '../hooks/useCurrentUser';

interface RequireAdminProps {
  children: React.ReactNode;
}

/**
 * Guards a route behind admin authentication.
 *
 * - Loading: renders nothing while the session check is in flight
 * - Not authenticated (user is null): redirects to `/`
 * - Authenticated but not an admin (role !== "admin"): redirects to `/`
 * - Admin: renders children
 */
export function RequireAdmin({ children }: RequireAdminProps) {
  const { user, loading } = useCurrentUser();

  if (loading) return null;

  if (!user || user.role !== 'admin') return <Navigate to="/" replace />;

  return <>{children}</>;
}
