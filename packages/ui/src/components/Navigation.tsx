import { Link, useNavigate, useLocation } from 'react-router-dom';
import { navigateWithTransition } from '../lib/navigation';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { api } from '../lib/api';
import { useConfig } from '../lib/config';
import styles from './Navigation.module.css';

export function Navigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading } = useCurrentUser();
  const { config } = useConfig();

  function handleNav(e: React.MouseEvent<HTMLAnchorElement>, path: string) {
    e.preventDefault();
    navigateWithTransition(navigate, path);
  }

  async function handleLogout() {
    try {
      await api.logout();
    } catch {
      // Ignore — backend may be unreachable in dev
    }
    window.location.href = '/';
  }

  return (
    <nav className={styles.nav}>
      <Link to="/" className={styles.logo} onClick={(e) => handleNav(e, '/')}>
        {config.platform.logo_text}
      </Link>
      <ul className={styles.links}>
        <li>
          <Link
            to="/"
            className={`${styles.link} ${location.pathname === '/' ? styles.linkActive : ''}`}
            onClick={(e) => handleNav(e, '/')}
          >
            Gallery
          </Link>
        </li>
        <li>
          <Link
            to="/artists"
            className={`${styles.link} ${location.pathname.startsWith('/artists') ? styles.linkActive : ''}`}
            onClick={(e) => handleNav(e, '/artists')}
          >
            Artists
          </Link>
        </li>
        {user?.artist && (
          <li>
            <Link
              to="/dashboard"
              className={`${styles.link} ${location.pathname.startsWith('/dashboard') ? styles.linkActive : ''}`}
              onClick={(e) => handleNav(e, '/dashboard')}
            >
              Dashboard
            </Link>
          </li>
        )}
        {user?.role === 'admin' && (
          <li>
            <Link
              to="/admin"
              className={`${styles.link} ${location.pathname.startsWith('/admin') ? styles.linkActive : ''}`}
              onClick={(e) => handleNav(e, '/admin')}
            >
              Admin
            </Link>
          </li>
        )}
        {!loading && !user && (
          <li>
            <Link
              to="/login"
              className={`${styles.link} ${location.pathname === '/login' ? styles.linkActive : ''}`}
              onClick={(e) => handleNav(e, '/login')}
            >
              Login
            </Link>
          </li>
        )}
        {user && (
          <li>
            <button
              type="button"
              className={styles.link}
              onClick={handleLogout}
            >
              Logout
            </button>
          </li>
        )}
      </ul>
    </nav>
  );
}
