/**
 * DashboardOverview — landing page of the artist dashboard (/dashboard).
 *
 * Renders four stat cards (active listings, ongoing auctions, revenue, sales)
 * and a "Recent Sales" section showing up to 5 completed sales from the API.
 */
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import styles from "./DashboardOverview.module.css";

// ── Types ────────────────────────────────────────────────────────────────────

interface SaleEntry {
  id: number;
  amount_cents: number;
  currency: string;
  status: string;
  created_at: string;
  artwork: {
    id: number;
    title: string;
  };
}

interface DashboardData {
  active_listings_count: number;
  ongoing_auctions_count: number;
  total_revenue_cents: number;
  sales_history: SaleEntry[];
  sales_total: number;
  sales_page: number;
  sales_per_page: number;
  pending_payouts: unknown[];
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatCents(cents: number): string {
  return (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

/**
 * Returns a human-friendly relative date string:
 * "today", "yesterday", "N days ago", or a fallback date string.
 */
function relativeDate(iso: string): string {
  const then = new Date(iso);
  const now = new Date();

  // Strip time — compare calendar days
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const thenStart = new Date(
    then.getFullYear(),
    then.getMonth(),
    then.getDate(),
  );

  const diffMs = todayStart.getTime() - thenStart.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "today";
  if (diffDays === 1) return "yesterday";
  if (diffDays > 1 && diffDays < 30) return `${diffDays} days ago`;

  // Fallback for older entries
  return then.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// ── Sub-components ────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string;
  loading: boolean;
}

function StatCard({ label, value, loading }: StatCardProps) {
  return (
    <div className={styles.statCard}>
      <p className={styles.statLabel}>{label}</p>
      {loading ? (
        <div className={`${styles.statValueSkeleton} skeleton`} />
      ) : (
        <p className={styles.statValue}>{value}</p>
      )}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export function DashboardOverview() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/dashboard", { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<DashboardData>;
      })
      .then((json) => {
        if (!cancelled) setData(json);
      })
      .catch(() => {
        // Leave data as null — empty state is shown
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const activeListings = data?.active_listings_count ?? 0;
  const ongoingAuctions = data?.ongoing_auctions_count ?? 0;
  const totalRevenue = data?.total_revenue_cents ?? 0;
  const salesCount = data?.sales_total ?? 0;

  const recentSales = (data?.sales_history ?? []).slice(0, 5);

  return (
    <div className={styles.page}>
      {/* ── Stat cards ── */}
      <section aria-label="Overview statistics">
        <div className={styles.statsGrid}>
          <StatCard
            label="Active Listings"
            value={String(activeListings)}
            loading={loading}
          />
          <StatCard
            label="Ongoing Auctions"
            value={String(ongoingAuctions)}
            loading={loading}
          />
          <StatCard
            label="Revenue"
            value={formatCents(totalRevenue)}
            loading={loading}
          />
          <StatCard
            label="Sales"
            value={String(salesCount)}
            loading={loading}
          />
        </div>
      </section>

      {/* ── Recent sales ── */}
      <section aria-label="Recent sales">
        <h2 className={styles.sectionHeading}>Recent Sales</h2>

        {loading ? (
          <ul className={styles.salesList}>
            {Array.from({ length: 3 }).map((_, i) => (
              <li key={i} className={styles.saleRow}>
                <div
                  className="skeleton"
                  style={{ height: "1rem", width: "50%", borderRadius: "var(--radius-sm)" }}
                />
                <div
                  className="skeleton"
                  style={{ height: "1rem", width: "5rem", borderRadius: "var(--radius-sm)" }}
                />
                <div
                  className="skeleton"
                  style={{ height: "1rem", width: "4rem", borderRadius: "var(--radius-sm)" }}
                />
              </li>
            ))}
          </ul>
        ) : recentSales.length === 0 ? (
          <p className={styles.emptyState}>
            No sales yet.{" "}
            <Link to="/dashboard/artworks/new" className={styles.emptyLink}>
              Create your first listing
            </Link>
          </p>
        ) : (
          <ul className={styles.salesList}>
            {recentSales.map((sale) => (
              <li key={sale.id} className={styles.saleRow}>
                <span className={styles.saleTitle}>{sale.artwork.title}</span>
                <span className={styles.saleDate}>
                  {relativeDate(sale.created_at)}
                </span>
                <span className={styles.saleAmount}>
                  {formatCents(sale.amount_cents)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
