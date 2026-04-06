/**
 * CheckoutFlow -- Stripe Elements payment form for auction purchases.
 *
 * When VITE_STRIPE_PUBLISHABLE_KEY is set, the component loads Stripe Elements
 * and renders a real CardElement for card input. It creates a PaymentIntent via
 * the backend and confirms payment client-side using stripe.confirmCardPayment.
 *
 * When the key is NOT set (dev mode), the component falls back to a mock payment
 * simulation with fake card inputs and a 2-second delay, so the full UI can be
 * tested without Stripe keys or a running backend.
 */
import { useState, useEffect } from "react";
import { loadStripe, type Stripe } from "@stripe/stripe-js";
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { api } from "../lib/api";
import styles from "./CheckoutFlow.module.css";

// ── Stripe singleton ────────────────────────────────────────────────────────

const STRIPE_PK = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as
  | string
  | undefined;

const stripePromise = STRIPE_PK ? loadStripe(STRIPE_PK) : null;

// ── Types ───────────────────────────────────────────────────────────────────

export interface CheckoutFlowProps {
  /** Total purchase price in dollars */
  amount: number;
  /** Title of the artwork being purchased */
  artworkTitle: string;
  /** Auction ID — used to create a PaymentIntent on the backend */
  auctionId?: number;
  /** Called after a successful payment */
  onSuccess?: () => void;
  /** Called when the payment fails */
  onError?: (error: string) => void;
}

type FlowState = "input" | "processing" | "success" | "error";

function formatDollars(amount: number): string {
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

// ── Card element styling (matches Glyph tokens via CSS vars) ────────────────

const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      fontSize: "14px",
      fontFamily: "var(--font-family-mono, monospace)",
      color: "var(--color-text, #1a1a1a)",
      "::placeholder": {
        color: "var(--color-text-secondary, #888)",
      },
    },
    invalid: {
      color: "var(--color-error, #DC2626)",
    },
  },
};

// ── Inner form (used when Stripe is available) ──────────────────────────────

interface StripeFormProps {
  amount: number;
  artworkTitle: string;
  auctionId?: number;
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

function StripeForm({
  amount,
  artworkTitle,
  auctionId,
  onSuccess,
  onError,
}: StripeFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [state, setState] = useState<FlowState>("input");
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!stripe || !elements) return;

    setState("processing");
    try {
      // Create PaymentIntent on the backend
      const { client_secret } = await api.payments.createIntent(
        auctionId ?? 0,
      );

      // Confirm payment with the card element
      const cardElement = elements.getElement(CardElement);
      if (!cardElement) throw new Error("Card element not found");

      const { error: stripeError, paymentIntent } =
        await stripe.confirmCardPayment(client_secret, {
          payment_method: { card: cardElement },
        });

      if (stripeError) {
        throw new Error(stripeError.message ?? "Payment failed");
      }

      if (paymentIntent?.status === "succeeded") {
        setState("success");
        onSuccess?.();
      } else {
        throw new Error(`Unexpected status: ${paymentIntent?.status}`);
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Payment failed";
      setState("error");
      setError(message);
      onError?.(message);
    }
  };

  const handleRetry = () => {
    setError("");
    setState("input");
  };

  if (state === "processing") {
    return (
      <div className={styles.container}>
        <div className={styles.processingOverlay}>
          <div className={styles.spinner} />
          <p className={styles.processingText}>Processing payment...</p>
        </div>
      </div>
    );
  }

  if (state === "success") {
    return (
      <div className={styles.container}>
        <div className={styles.successState}>
          <div className={styles.successIcon}>&#10003;</div>
          <p className={styles.successTitle}>Payment successful</p>
          <p className={styles.successSubtext}>
            You purchased <strong>{artworkTitle}</strong> for{" "}
            {formatDollars(amount)}.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.priceSection}>
        <p className={styles.artworkTitle}>{artworkTitle}</p>
        <p className={styles.priceAmount}>{formatDollars(amount)}</p>
      </div>

      <div className={styles.cardInputArea}>
        <label className={styles.cardLabel}>Card details</label>
        <div className={styles.stripeElementWrap}>
          <CardElement options={CARD_ELEMENT_OPTIONS} />
        </div>
      </div>

      {state === "error" && (
        <div className={styles.errorState}>
          <p className={styles.errorMessage}>{error}</p>
          <button
            className={styles.retryBtn}
            onClick={handleRetry}
            type="button"
          >
            Try again
          </button>
        </div>
      )}

      <button
        className={styles.submitBtn}
        onClick={handleSubmit}
        disabled={!stripe || state !== "input"}
        type="button"
      >
        Complete purchase
      </button>
    </div>
  );
}

// ── Mock form (used when Stripe keys are not configured) ────────────────────

function MockForm({
  amount,
  artworkTitle,
  onSuccess,
  onError,
}: Omit<StripeFormProps, "auctionId">) {
  const [state, setState] = useState<FlowState>("input");
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setState("processing");
    try {
      // Simulate network + payment processing delay
      await new Promise((r) => setTimeout(r, 2000));
      setState("success");
      onSuccess?.();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Payment failed";
      setState("error");
      setError(message);
      onError?.(message);
    }
  };

  const handleRetry = () => {
    setError("");
    setState("input");
  };

  if (state === "processing") {
    return (
      <div className={styles.container}>
        <div className={styles.processingOverlay}>
          <div className={styles.spinner} />
          <p className={styles.processingText}>Processing payment...</p>
        </div>
      </div>
    );
  }

  if (state === "success") {
    return (
      <div className={styles.container}>
        <div className={styles.successState}>
          <div className={styles.successIcon}>&#10003;</div>
          <p className={styles.successTitle}>Payment successful</p>
          <p className={styles.successSubtext}>
            You purchased <strong>{artworkTitle}</strong> for{" "}
            {formatDollars(amount)}.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.priceSection}>
        <p className={styles.artworkTitle}>{artworkTitle}</p>
        <p className={styles.priceAmount}>{formatDollars(amount)}</p>
      </div>

      <div className={styles.testModeBanner}>Test Mode</div>

      <div className={styles.cardInputArea}>
        <label className={styles.cardLabel}>Card number</label>
        <input
          className={styles.cardInput}
          type="text"
          placeholder="4242 4242 4242 4242"
          maxLength={19}
          autoComplete="cc-number"
        />
        <div className={styles.cardRow}>
          <div>
            <label className={styles.cardLabel}>Expiry</label>
            <input
              className={styles.cardInput}
              type="text"
              placeholder="MM / YY"
              maxLength={7}
              autoComplete="cc-exp"
            />
          </div>
          <div>
            <label className={styles.cardLabel}>CVC</label>
            <input
              className={styles.cardInput}
              type="text"
              placeholder="123"
              maxLength={4}
              autoComplete="cc-csc"
            />
          </div>
        </div>
      </div>

      {state === "error" && (
        <div className={styles.errorState}>
          <p className={styles.errorMessage}>{error}</p>
          <button
            className={styles.retryBtn}
            onClick={handleRetry}
            type="button"
          >
            Try again
          </button>
        </div>
      )}

      <button
        className={styles.submitBtn}
        onClick={handleSubmit}
        disabled={state !== "input"}
        type="button"
      >
        Complete purchase
      </button>
    </div>
  );
}

// ── Public component ────────────────────────────────────────────────────────

/**
 * CheckoutFlow -- renders Stripe Elements when VITE_STRIPE_PUBLISHABLE_KEY is
 * set, otherwise falls back to a mock payment form for dev/testing.
 */
export function CheckoutFlow({
  amount,
  artworkTitle,
  auctionId,
  onSuccess,
  onError,
}: CheckoutFlowProps) {
  const [stripe, setStripe] = useState<Stripe | null>(null);
  const [stripeLoading, setStripeLoading] = useState(!!stripePromise);

  useEffect(() => {
    if (!stripePromise) return;
    let cancelled = false;
    stripePromise.then((s) => {
      if (!cancelled) {
        setStripe(s);
        setStripeLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Loading state while Stripe.js loads
  if (stripeLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.processingOverlay}>
          <div className={styles.spinner} />
          <p className={styles.processingText}>Loading payment form...</p>
        </div>
      </div>
    );
  }

  // Real Stripe Elements form
  if (stripe) {
    return (
      <Elements stripe={stripe}>
        <StripeForm
          amount={amount}
          artworkTitle={artworkTitle}
          auctionId={auctionId}
          onSuccess={onSuccess}
          onError={onError}
        />
      </Elements>
    );
  }

  // Mock fallback when Stripe keys are not configured
  return (
    <MockForm
      amount={amount}
      artworkTitle={artworkTitle}
      onSuccess={onSuccess}
      onError={onError}
    />
  );
}
