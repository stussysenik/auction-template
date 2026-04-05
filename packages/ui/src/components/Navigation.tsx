import { Link, useNavigate, useLocation } from 'react-router-dom';
import { navigateWithTransition } from '../lib/navigation';
import { useCurrentUser } from '../hooks/useCurrentUser';
import styles from './Navigation.module.css';

export function Navigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useCurrentUser();

  function handleNav(e: React.MouseEvent<HTMLAnchorElement>, path: string) {
    e.preventDefault();
    navigateWithTransition(navigate, path);
  }

  return (
    <nav className={styles.nav}>
      <Link to="/" className={styles.logo} onClick={(e) => handleNav(e, '/')}>
        MLSC AUCTIONS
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
      </ul>
    </nav>
  );
}
