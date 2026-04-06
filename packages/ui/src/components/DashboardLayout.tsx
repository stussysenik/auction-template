import { NavLink, Outlet } from 'react-router-dom';
import { useConfig } from '../lib/config';
import styles from './DashboardLayout.module.css';

/**
 * DashboardLayout wraps all artist dashboard routes.
 *
 * Uses a CSS Grid sidebar + content pattern: 240px sidebar on the left,
 * remaining width for the page content rendered via <Outlet />.
 *
 * At viewport widths below 768px the sidebar collapses into a horizontal
 * nav bar that appears above the content area.
 *
 * Active link state is handled by react-router-dom's NavLink, which adds
 * the `active` class automatically. We map that to `navLinkActive` via the
 * className callback to stay within CSS Modules.
 *
 * Feature flags: the Payments nav link is hidden when payments_enabled is false.
 */
export function DashboardLayout() {
  const { config } = useConfig();

  function navLinkClass({ isActive }: { isActive: boolean }) {
    return `${styles.navLink}${isActive ? ` ${styles.navLinkActive}` : ''}`;
  }

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <p className={styles.sidebarTitle}>Dashboard</p>
        <ul className={styles.nav}>
          <li>
            <NavLink to="/dashboard" end className={navLinkClass}>
              Overview
            </NavLink>
          </li>
          <li>
            <NavLink to="/dashboard/artworks" className={navLinkClass}>
              Artworks
            </NavLink>
          </li>
          {config.features.payments_enabled && (
            <li>
              <NavLink to="/dashboard/payments" className={navLinkClass}>
                Payments
              </NavLink>
            </li>
          )}
          <li>
            <NavLink to="/dashboard/profile" className={navLinkClass}>
              Profile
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
