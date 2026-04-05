import { NavLink, Outlet } from 'react-router-dom';
import styles from './AdminLayout.module.css';

/**
 * AdminLayout wraps all admin routes (/admin/*).
 *
 * Uses the same CSS Grid sidebar + content pattern as DashboardLayout:
 * 240px sidebar on the left, remaining width for page content via <Outlet />.
 *
 * At viewport widths below 768px the sidebar collapses into a horizontal
 * nav bar that appears above the content area.
 *
 * Active link state is handled by react-router-dom's NavLink className callback
 * to stay within CSS Modules scope.
 */
export function AdminLayout() {
  function navLinkClass({ isActive }: { isActive: boolean }) {
    return `${styles.navLink}${isActive ? ` ${styles.navLinkActive}` : ''}`;
  }

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <p className={styles.sidebarTitle}>Admin</p>
        <ul className={styles.nav}>
          <li>
            <NavLink to="/admin" end className={navLinkClass}>
              Overview
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/artists" className={navLinkClass}>
              Artists
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/artworks" className={navLinkClass}>
              Artworks
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/auctions" className={navLinkClass}>
              Auctions
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/users" className={navLinkClass}>
              Users
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/theme" className={navLinkClass}>
              Theme
            </NavLink>
          </li>
        </ul>
      </aside>
      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  );
}
