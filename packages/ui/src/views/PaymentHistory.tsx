/**
 * PaymentHistory — artist payment ledger (/dashboard/payments).
 *
 * Displays summary stats (total earned, pending payouts, failed) and a
 * detailed table of all payment records including status and payout info.
 *
 * Fetches from GET /api/payments. When the Rails backend is unreachable
 * (DEV mode), falls back to MOCK_PAYMENT_HISTORY from the mock module.
 */
import { useState, useEffect } from "react";
import {
  MOCK_PAYMENT_HISTORY,
  MOCK_ARTIST_PROFILE,
  delay,
  type MockPaymentRecord,
} from "../lib/mock";
import { StripeOnboarding, type StripeStatus } from "../components/StripeOnboarding";
import { useCurrentUser } from "../hooks/useCurrentUser";
import styles from "./PaymentHistory.module.css";

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatCents(cents: number): string {
  return (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const STATUS_LABELS: Record<MockPaymentRecord["status"], string> = {
  authorized: "Authorized",
  captured: "Captured",
  refunded: "Refunded",
  payout_pending: "Payout pending",
  payout_completed: "Paid out",
  payout_failed: "Payout failed",
};

const STATUS_BADGE: Record<MockPaymentRecord["status"], string> = {
  authorized: styles.badge_authorized,
  captured: styles.badge_captured,
  refunded: styles.badge_refunded,
  payout_pending: styles.badge_payout_pending,
  payout_completed: styles.badge_payout_completed,
  payout_failed: styles.badge_payout_failed,
};

const PAYOUT_LABELS: Record<MockPaymentRecord["payout_status"], string> = {
  pending: "Pending",
  completed: "Completed",
  failed: "Failed",
  not_applicable: "N/A",
};

const PAYOUT_BADGE: Record<MockPaymentRecord["payout_status"], string> = {
  pending: styles.payout_pending,
  completed: styles.payout_completed,
  failed: styles.payout_failed,
  not_applicable: styles.payout_not_applicable,
};

// ── Sub-components ───────────────────────────────────────────────────────────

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

// ── Main component ───────────────────────────────────────────────────────────

export function PaymentHistory() {
  const [payments, setPayments] = useState<MockPaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [stripeStatus, setStripeStatus] = useState<StripeStatus>("not_connected");
  const [stripeLoading, setStripeLoading] = useState(true);
  const { user, loading: userLoading } = useCurrentUser();

  // Fetch payment history
  useEffect(() => {
    let cancelled = false;

    fetch("/api/payments", { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<MockPaymentRecord[]>;
      })
      .then((data) => {
        if (!cancelled) setPayments(data);
      })
      .catch(async () => {
        // DEV fallback: use mock payment history after simulated latency
        await delay();
        if (!cancelled) setPayments(MOCK_PAYMENT_HISTORY);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch Stripe Connect status from artist profile
  useEffect(() => {
    const artistId = user?.artist?.id;
    if (!artistId) {
      if (!userLoading) setStripeLoading(false);
      return;
    }

    let cancelled = false;

    fetch(`/api/artists/${artistId}`, { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<{ stripe_connect_status: string | null }>;
      })
      .then((profile) => {
        if (!cancelled) {
          const raw = profile.stripe_connect_status ?? "not_connected";
          setStripeStatus(raw as StripeStatus);
        }
      })
      .catch(async () => {
        await delay();
        if (!cancelled) {
          const raw = MOCK_ARTIST_PROFILE.stripe_connect_status ?? "not_connected";
          setStripeStatus(raw as StripeStatus);
        }
      })
      .finally(() => {
        if (!cancelled) setStripeLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user?.artist?.id, userLoading]);

  // ── Derived stats ────────────────────────────────────────────

  const totalEarned = payments
    .filter((p) => p.status === "payout_completed" || p.status === "captured")
    .reduce((sum, p) => sum + p.amount_cents, 0);

  const pendingPayout = payments
    .filter((p) => p.payout_status === "pending")
    .reduce((sum, p) => sum + p.amount_cents, 0);

  const failedCount = payments.filter(
    (p) => p.payout_status === "failed",
  ).length;

  const totalTransactions = payments.length;

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Payments</h1>

      {/* ── Stripe Connect onboarding ── */}
      {!stripeLoading && !userLoading && stripeStatus !== "active" && (
        <StripeOnboarding status={stripeStatus} />
      )}

      {/* ── Summary stats ── */}
      <section aria-label="Payment statistics">
        <div className={styles.statsGrid}>
          <StatCard
            label="Total Earned"
            value={formatCents(totalEarned)}
            loading={loading}
          />
          <StatCard
            label="Pending Payout"
            value={formatCents(pendingPayout)}
            loading={loading}
          />
          <StatCard
            label="Failed"
            value={String(failedCount)}
            loading={loading}
          />
          <StatCard
            label="Transactions"
            value={String(totalTransactions)}
            loading={loading}
          />
        </div>
      </section>

      {/* ── Payment table ── */}
      <section aria-label="Payment history">
        {loading ? (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Date</th>
                  <th className={styles.th}>Artwork</th>
                  <th className={styles.th}>Buyer</th>
                  <th className={styles.th}>Amount</th>
                  <th className={styles.th}>Status</th>
                  <th className={styles.th}>Payout</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className={styles.row}>
                    {Array.from({ length: 6 }).map((_, j) => (
                      <td key={j} className={styles.td}>
                        <div
                          className="skeleton"
                          style={{
                            height: "1rem",
                            width: `${60 + Math.random() * 40}%`,
                            borderRadius: "var(--radius-sm)",
                          }}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : payments.length === 0 ? (
          <p className={styles.emptyState}>No payments recorded yet.</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Date</th>
                  <th className={styles.th}>Artwork</th>
                  <th className={styles.th}>Buyer</th>
                  <th className={styles.th}>Amount</th>
                  <th className={styles.th}>Status</th>
                  <th className={styles.th}>Payout</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id} className={styles.row}>
                    <td className={`${styles.td} ${styles.tdMono}`}>
                      {formatDate(payment.created_at)}
                    </td>
                    <td className={styles.td}>{payment.artwork.title}</td>
                    <td className={styles.td}>{payment.buyer_email}</td>
                    <td className={`${styles.td} ${styles.tdMono}`}>
                      {formatCents(payment.amount_cents)}
                    </td>
                    <td className={styles.td}>
                      <span
                        className={`${styles.badge} ${STATUS_BADGE[payment.status]}`}
                      >
                        {STATUS_LABELS[payment.status]}
                      </span>
                    </td>
                    <td className={styles.td}>
                      <span
                        className={`${styles.payoutBadge} ${PAYOUT_BADGE[payment.payout_status]}`}
                      >
                        {PAYOUT_LABELS[payment.payout_status]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
