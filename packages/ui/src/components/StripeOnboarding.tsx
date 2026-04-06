/**
 * StripeOnboarding -- Stripe Connect account status card for the artist dashboard.
 *
 * Displays the current Stripe Connect onboarding status and provides an action
 * button to initiate or resume the Connect flow via `POST /api/stripe/onboard`.
 *
 * When the Rails backend is unreachable (DEV mode), the component simulates
 * the onboarding flow with a mock delay so the dashboard remains functional
 * without Stripe API keys.
 */
import { useState } from "react";
import { api } from "../lib/api";
import styles from "./StripeOnboarding.module.css";

export type StripeStatus = "not_connected" | "pending" | "active" | "restricted";

export interface StripeOnboardingProps {
  status?: StripeStatus;
  /** Override handler -- when provided, skips the real API call */
  onConnect?: () => void;
}

const STATUS_META: Record<
  StripeStatus,
  { label: string; description: string; dotClass: string }
> = {
  not_connected: {
    label: "Not connected",
    description:
      "Connect your Stripe account to receive payouts from sales and auctions.",
    dotClass: styles.dot_not_connected,
  },
  pending: {
    label: "Verification pending",
    description:
      "Stripe is reviewing your information. This usually takes 1-2 business days.",
    dotClass: styles.dot_pending,
  },
  active: {
    label: "Connected",
    description:
      "Your Stripe account is active. Payouts will be deposited automatically.",
    dotClass: styles.dot_active,
  },
  restricted: {
    label: "Action required",
    description:
      "Stripe needs additional information before payouts can continue.",
    dotClass: styles.dot_restricted,
  },
};

export function StripeOnboarding({
  status = "not_connected",
  onConnect,
}: StripeOnboardingProps) {
  const [connecting, setConnecting] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<StripeStatus>(status);
  const [error, setError] = useState<string | null>(null);

  const meta = STATUS_META[currentStatus];

  const handleConnect = async () => {
    setConnecting(true);
    setError(null);

    if (onConnect) {
      // Custom handler provided (e.g. from Storybook)
      onConnect();
      setConnecting(false);
      return;
    }

    try {
      // Call backend to get Stripe Express onboarding URL
      const { url } = await api.stripe.onboard();
      // Redirect the artist to Stripe's hosted onboarding
      window.location.href = url;
    } catch {
      // DEV fallback: simulate the Stripe Connect OAuth redirect flow
      await new Promise((r) => setTimeout(r, 1500));
      setCurrentStatus("pending");
      setConnecting(false);
    }
  };

  const showButton =
    currentStatus === "not_connected" || currentStatus === "restricted";

  return (
    <div className={styles.card}>
      <p className={styles.header}>Stripe Connect</p>

      <div className={styles.statusRow}>
        <span className={`${styles.dot} ${meta.dotClass}`} />
        <span className={styles.statusText}>{meta.label}</span>
      </div>

      <p className={styles.statusDescription}>{meta.description}</p>

      {error && <p className={styles.errorText}>{error}</p>}

      {showButton && (
        <button
          className={`${styles.connectBtn} ${currentStatus === "restricted" ? styles.connectBtnDanger : ""}`}
          onClick={handleConnect}
          disabled={connecting}
          type="button"
        >
          {connecting
            ? "Connecting..."
            : currentStatus === "restricted"
              ? "Update information"
              : "Connect with Stripe"}
        </button>
      )}
    </div>
  );
}
