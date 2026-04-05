/**
 * Offline fallback page displayed when a navigation request fails
 * and the user has no network connectivity.
 *
 * Uses the project's design tokens (CSS custom properties) for consistent
 * styling with the rest of the auction platform.
 */
export default function Offline() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        padding: 'var(--space-xl)',
        textAlign: 'center',
        fontFamily: 'var(--font-family)',
      }}
    >
      <h1
        style={{
          fontSize: 'var(--text-2xl)',
          fontWeight: 'var(--font-weight-bold)',
          lineHeight: 'var(--line-height-heading)',
          letterSpacing: 'var(--letter-spacing-heading)',
          color: 'var(--color-text)',
          margin: '0 0 var(--space-md)',
        }}
      >
        You're offline
      </h1>
      <p
        style={{
          fontSize: 'var(--text-lg)',
          lineHeight: 'var(--line-height-body)',
          color: 'var(--color-text-secondary)',
          maxWidth: 'var(--prose-max-width)',
          margin: '0 0 var(--space-xl)',
        }}
      >
        Check your connection and try again.
      </p>
      <button
        onClick={() => window.location.reload()}
        style={{
          fontSize: 'var(--text-base)',
          fontWeight: 'var(--font-weight-medium)',
          fontFamily: 'var(--font-family)',
          color: 'var(--color-bg)',
          backgroundColor: 'var(--color-accent)',
          border: 'none',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--space-sm) var(--space-lg)',
          minHeight: 'var(--touch-target-min)',
          cursor: 'pointer',
        }}
      >
        Retry
      </button>
    </div>
  );
}
