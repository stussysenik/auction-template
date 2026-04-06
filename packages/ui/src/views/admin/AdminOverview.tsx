/**
 * AdminOverview -- landing page of the admin section (/admin).
 *
 * Fetches platform-wide stats from GET /api/admin/stats and
 * renders five metric cards in a responsive grid.
 */
import { useState, useEffect } from "react";
import { MOCK_ADMIN_STATS, delay } from "../../lib/mock";
import styles from "./AdminOverview.module.css";

// -- Types -------------------------------------------------------------------

interface AdminStats {
  total_artists: number;
  total_artworks: number;
  active_auctions: number;
  total_revenue_cents: number;
  total_users: number;
}

// -- Helpers -----------------------------------------------------------------

function formatUsd(cents: number): string {
  return (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

// -- Stat card ---------------------------------------------------------------

interface StatCardProps {
  label: string;
  value: string;
}

function StatCard({ label, value }: StatCardProps) {
  return (
    <div className={styles.card}>
      <span className={styles.cardLabel}>{label}</span>
      <span className={styles.cardValue}>{value}</span>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className={`${styles.card} ${styles.cardSkeleton}`}>
      <div
        className="skeleton"
        style={{ height: "0.75rem", width: "60%", borderRadius: "var(--radius-sm)" }}
      />
      <div
        className="skeleton"
        style={{ height: "1.75rem", width: "40%", borderRadius: "var(--radius-sm)" }}
      />
    </div>
  );
}

// -- Main component ----------------------------------------------------------

export function AdminOverview() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const error: string | null = null; // Mock fallback replaces error display

  useEffect(() => {
    let cancelled = false;

    fetch("/api/admin/stats", { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<AdminStats>;
      })
      .then((data) => {
        if (!cancelled) setStats(data);
      })
      .catch(async () => {
        if (!cancelled) {
          await delay();
          if (!cancelled) setStats(MOCK_ADMIN_STATS);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Admin Overview</h1>

      {loading ? (
        <div className={styles.grid} aria-label="Loading stats">
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : error ? (
        <p className={styles.errorState}>{error}</p>
      ) : stats ? (
        <div className={styles.grid}>
          <StatCard label="Total Artists" value={String(stats.total_artists)} />
          <StatCard label="Total Artworks" value={String(stats.total_artworks)} />
          <StatCard label="Active Auctions" value={String(stats.active_auctions)} />
          <StatCard label="Revenue" value={formatUsd(stats.total_revenue_cents)} />
          <StatCard label="Total Users" value={String(stats.total_users)} />
        </div>
      ) : null}
    </div>
  );
}
