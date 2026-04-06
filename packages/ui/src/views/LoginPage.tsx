import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { api } from '../lib/api';
import styles from './LoginPage.module.css';

/**
 * Magic-link login page.
 *
 * Three visual states:
 *   1. "input"  — email form with a "Send Magic Link" button
 *   2. "sent"   — confirmation message with resend (60 s cooldown)
 *   3. "error"  — inline error below the form
 *
 * In Vite dev mode a "DEV: Skip Login" button appears so the dashboard
 * is reachable without a running Rails backend.
 */
export function LoginPage() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'input' | 'sent' | 'error'>('input');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useCurrentUser();

  // If already authenticated, redirect to the page they came from (or /dashboard)
  const from = (location.state as Record<string, { pathname?: string }> | null)?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
  }, [user, from, navigate]);

  /** Basic email format check */
  const validateEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

  /** Submit email to the magic-link endpoint */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      setState('error');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.login(email);
      setState('sent');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : '';
      if (message.includes('429')) {
        setError('Too many requests. Please try again in a few minutes.');
      } else {
        setError('Something went wrong. Please try again.');
      }
      setState('error');
    } finally {
      setLoading(false);
    }
  };

  /** Resend the magic link with a 60-second cooldown */
  const handleResend = async () => {
    setResendCooldown(60);
    const interval = setInterval(() => {
      setResendCooldown((c) => {
        if (c <= 1) {
          clearInterval(interval);
          return 0;
        }
        return c - 1;
      });
    }, 1000);

    try {
      await api.login(email);
    } catch {
      // Silently ignore — user can retry after cooldown
    }
  };

  /** DEV bypass: navigate straight to the protected route */
  const handleDevBypass = () => {
    navigate(from, { replace: true });
  };

  // Already logged in — render nothing while the redirect effect fires
  if (user) return null;

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        {state === 'sent' ? (
          /* ---- Check-your-email confirmation ---- */
          <div className={styles.success}>
            <div className={styles.successIcon}>&#9993;</div>
            <h1 className={styles.successHeading}>Check your email</h1>
            <p className={styles.successText}>
              We sent a magic link to{' '}
              <span className={styles.email}>{email}</span>.
              <br />
              Click the link to sign in.
            </p>
            <button
              type="button"
              className={styles.resendBtn}
              disabled={resendCooldown > 0}
              onClick={handleResend}
            >
              {resendCooldown > 0
                ? `Resend in ${resendCooldown}s`
                : 'Resend magic link'}
            </button>
          </div>
        ) : (
          /* ---- Email input form ---- */
          <>
            <h1 className={styles.heading}>Sign in</h1>
            <p className={styles.subtext}>
              Enter your email and we&rsquo;ll send you a magic link.
            </p>

            <form className={styles.form} onSubmit={handleSubmit}>
              <input
                className={styles.input}
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (state === 'error') setState('input');
                }}
                autoFocus
                required
              />

              {state === 'error' && error && (
                <p className={styles.error}>{error}</p>
              )}

              <button
                type="submit"
                className={styles.button}
                disabled={loading}
              >
                {loading ? 'Sending\u2026' : 'Send Magic Link'}
              </button>
            </form>
          </>
        )}

        {/* Bypass for dev mode or ?demo=true (production demos without Rails) */}
        {(import.meta.env.DEV || new URLSearchParams(window.location.search).has('demo')) && (
          <div className={styles.devBypass}>
            <button
              type="button"
              className={styles.devButton}
              onClick={handleDevBypass}
            >
              DEV: Skip Login
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
