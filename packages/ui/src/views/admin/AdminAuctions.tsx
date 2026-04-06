/**
 * AdminAuctions -- auction oversight for admins (/admin/auctions).
 *
 * Fetches all auctions and auto-refreshes every 5 seconds.
 * Shows a pulsing "Live" indicator in the header.
 */
import { useState, useEffect, useRef } from "react";
import { MOCK_ADMIN_AUCTIONS, delay } from "../../lib/mock";
import styles from "./AdminAuctions.module.css";

// -- Types -------------------------------------------------------------------

interface Auction {
  id: number;
  title: string;
  auction_mode: string;
  starting_price_cents: number;
  status: string;
  artist: { name: string };
}

// -- Helpers -----------------------------------------------------------------

function formatCents(cents: number): string {
  return (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

// -- Main component ----------------------------------------------------------

export function AdminAuctions() {
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const usingMockRef = useRef(false);

  function fetchAuctions(isInitial: boolean) {
    if (isInitial) setLoading(true);

    fetch("/api/admin/auctions", { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<Auction[]>;
      })
      .then((data) => {
        usingMockRef.current = false;
        setAuctions(data);
        setError(null);
      })
      .catch(async () => {
        if (!usingMockRef.current) {
          await delay();
          usingMockRef.current = true;
        }
        setAuctions(MOCK_ADMIN_AUCTIONS);
        setError(null);
      })
      .finally(() => {
        if (isInitial) setLoading(false);
      });
  }

  useEffect(() => {
    fetchAuctions(true);

    intervalRef.current = setInterval(() => {
      fetchAuctions(false);
    }, 5000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.heading}>Auctions</h1>
        <span className={styles.liveIndicator}>
          <span className={styles.liveDot} aria-hidden="true" />
          Live
        </span>
      </div>

      {loading ? (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Title</th>
                <th className={styles.th}>Artist</th>
                <th className={styles.th}>Mode</th>
                <th className={styles.th}>Price</th>
                <th className={styles.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 3 }).map((_, i) => (
                <tr key={i} className={styles.rowSkeleton}>
                  {Array.from({ length: 5 }).map((__, j) => (
                    <td key={j} className={styles.td}>
                      <div
                        className="skeleton"
                        style={{ height: "1rem", width: "80%", borderRadius: "var(--radius-sm)" }}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : error ? (
        <p className={styles.errorState}>{error}</p>
      ) : auctions.length === 0 ? (
        <p className={styles.emptyState}>No active auctions.</p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Title</th>
                <th className={styles.th}>Artist</th>
                <th className={styles.th}>Mode</th>
                <th className={styles.th}>Price</th>
                <th className={styles.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {auctions.map((auction) => (
                <tr key={auction.id} className={styles.row}>
                  <td className={styles.td}>{auction.title}</td>
                  <td className={styles.td}>{auction.artist.name}</td>
                  <td className={styles.td}>{auction.auction_mode}</td>
                  <td className={`${styles.td} ${styles.tdMono}`}>
                    {formatCents(auction.starting_price_cents)}
                  </td>
                  <td className={styles.td}>
                    <span className={styles.badge}>{auction.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
