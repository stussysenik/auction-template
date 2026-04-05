/**
 * Tokens.stories.tsx — Visual documentation for every design token.
 *
 * Renders color swatches, the typographic scale, the spacing scale,
 * elevation samples, border radii, and animation easings so designers
 * and engineers can audit the token system at a glance inside Storybook.
 */
import type { Meta, StoryObj } from '@storybook/react';

/* ---------- tiny inline styles (no external CSS needed) ---------- */
const sectionStyle: React.CSSProperties = {
  marginBottom: '3rem',
  fontFamily: 'var(--font-family)',
  color: 'var(--color-text)',
};

const heading: React.CSSProperties = {
  fontSize: 'var(--text-md)',
  fontWeight: 'var(--font-weight-bold)',
  letterSpacing: 'var(--letter-spacing-heading)',
  lineHeight: 'var(--line-height-heading)',
  marginBottom: '1rem',
  borderBottom: '1px solid var(--color-border)',
  paddingBottom: '0.5rem',
};

const grid: React.CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '1rem',
};

const label: React.CSSProperties = {
  fontSize: 'var(--text-sm)',
  color: 'var(--color-text-secondary)',
  marginTop: '0.25rem',
  fontFamily: 'var(--font-family-mono)',
};

/* ---------- Color tokens ---------- */
const colors = [
  { token: '--color-bg', name: 'Background' },
  { token: '--color-surface', name: 'Surface' },
  { token: '--color-text', name: 'Text' },
  { token: '--color-text-secondary', name: 'Text Secondary' },
  { token: '--color-border', name: 'Border' },
  { token: '--color-accent', name: 'Accent' },
  { token: '--color-bid-highlight', name: 'Bid Highlight' },
  { token: '--color-error', name: 'Error' },
  { token: '--color-success', name: 'Success' },
  { token: '--color-skeleton', name: 'Skeleton' },
  { token: '--color-skeleton-shimmer', name: 'Skeleton Shimmer' },
];

function ColorSwatch({ token, name }: { token: string; name: string }) {
  const isDark = token === '--color-text' || token === '--color-accent' || token === '--color-bid-highlight';
  return (
    <div style={{ width: 120, textAlign: 'center' }}>
      <div
        style={{
          width: 80,
          height: 80,
          borderRadius: 'var(--radius-md)',
          backgroundColor: `var(${token})`,
          border: '1px solid var(--color-border)',
          margin: '0 auto',
        }}
      />
      <div style={{ ...label, fontWeight: 500, color: isDark ? undefined : 'var(--color-text-secondary)' }}>
        {name}
      </div>
      <div style={label}>{token}</div>
    </div>
  );
}

/* ---------- Typography scale ---------- */
const typeScale = [
  { token: '--text-3xl', label: '3xl (48.83px)' },
  { token: '--text-2xl', label: '2xl (39.06px)' },
  { token: '--text-xl', label: 'xl (31.25px)' },
  { token: '--text-lg', label: 'lg (25px)' },
  { token: '--text-md', label: 'md (20px)' },
  { token: '--text-base', label: 'base (16px)' },
  { token: '--text-sm', label: 'sm (12.8px)' },
  { token: '--text-xs', label: 'xs (10.24px)' },
];

/* ---------- Spacing scale ---------- */
const spaces = [
  { token: '--space-xs', label: 'xs (4px)', px: 4 },
  { token: '--space-sm', label: 'sm (8px)', px: 8 },
  { token: '--space-md', label: 'md (16px)', px: 16 },
  { token: '--space-lg', label: 'lg (24px)', px: 24 },
  { token: '--space-xl', label: 'xl (32px)', px: 32 },
  { token: '--space-2xl', label: '2xl (48px)', px: 48 },
  { token: '--space-3xl', label: '3xl (64px)', px: 64 },
];

/* ---------- Elevation ---------- */
const shadows = [
  { token: '--shadow-sm', label: 'Small' },
  { token: '--shadow-md', label: 'Medium' },
  { token: '--shadow-lg', label: 'Large' },
];

/* ---------- Border Radius ---------- */
const radii = [
  { token: '--radius-sm', label: 'sm (2px)' },
  { token: '--radius-md', label: 'md (4px)' },
  { token: '--radius-lg', label: 'lg (8px)' },
];

/* ---------- Animation easings ---------- */
const easings = [
  { token: '--ease-out', label: 'Ease Out' },
  { token: '--ease-in-out', label: 'Ease In-Out' },
  { token: '--ease-spring', label: 'Ease Spring' },
];

const durations = [
  { token: '--duration-instant', label: 'Instant (0ms)' },
  { token: '--duration-fast', label: 'Fast (150ms)' },
  { token: '--duration-base', label: 'Base (300ms)' },
  { token: '--duration-slow', label: 'Slow (500ms)' },
  { token: '--duration-image-reveal', label: 'Image Reveal (400ms)' },
  { token: '--duration-theme-switch', label: 'Theme Switch (200ms)' },
];

/* ================================================================== */

function TokensPage() {
  return (
    <div style={{ padding: 'var(--space-xl)', backgroundColor: 'var(--color-bg)', minHeight: '100vh' }}>
      {/* Colors */}
      <section style={sectionStyle}>
        <h2 style={heading}>Color</h2>
        <div style={grid}>
          {colors.map((c) => (
            <ColorSwatch key={c.token} {...c} />
          ))}
        </div>
      </section>

      {/* Typography */}
      <section style={sectionStyle}>
        <h2 style={heading}>Typography Scale (Major Third 1.25)</h2>
        {typeScale.map((t) => (
          <div key={t.token} style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'baseline', gap: '1rem' }}>
            <span
              style={{
                fontSize: `var(${t.token})`,
                fontWeight: 'var(--font-weight-bold)',
                lineHeight: 'var(--line-height-heading)',
                fontFamily: 'var(--font-family)',
              }}
            >
              Auction
            </span>
            <span style={label}>{t.label}</span>
            <span style={{ ...label, opacity: 0.6 }}>{t.token}</span>
          </div>
        ))}
        <div style={{ marginTop: '1.5rem' }}>
          <h3 style={{ ...heading, fontSize: 'var(--text-base)', borderBottom: 'none', marginBottom: '0.5rem' }}>
            Font Weights
          </h3>
          <div style={{ display: 'flex', gap: '2rem', fontFamily: 'var(--font-family)', fontSize: 'var(--text-md)' }}>
            <span style={{ fontWeight: 400 }}>Normal (400)</span>
            <span style={{ fontWeight: 500 }}>Medium (500)</span>
            <span style={{ fontWeight: 700 }}>Bold (700)</span>
          </div>
        </div>
      </section>

      {/* Spacing */}
      <section style={sectionStyle}>
        <h2 style={heading}>Spacing</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {spaces.map((s) => (
            <div key={s.token} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div
                style={{
                  width: `var(${s.token})`,
                  height: 24,
                  backgroundColor: 'var(--color-accent)',
                  borderRadius: 'var(--radius-sm)',
                  flexShrink: 0,
                }}
              />
              <span style={label}>
                {s.label} — {s.token}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Elevation */}
      <section style={sectionStyle}>
        <h2 style={heading}>Elevation</h2>
        <div style={grid}>
          {shadows.map((s) => (
            <div
              key={s.token}
              style={{
                width: 160,
                height: 100,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'var(--color-surface)',
                boxShadow: `var(${s.token})`,
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
              }}
            >
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 'var(--text-sm)', fontWeight: 500, fontFamily: 'var(--font-family)' }}>
                  {s.label}
                </div>
                <div style={label}>{s.token}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Border Radius */}
      <section style={sectionStyle}>
        <h2 style={heading}>Border Radius</h2>
        <div style={grid}>
          {radii.map((r) => (
            <div key={r.token} style={{ textAlign: 'center' }}>
              <div
                style={{
                  width: 80,
                  height: 80,
                  backgroundColor: 'var(--color-accent)',
                  borderRadius: `var(${r.token})`,
                }}
              />
              <div style={{ ...label, marginTop: '0.5rem' }}>{r.label}</div>
              <div style={label}>{r.token}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Animation */}
      <section style={sectionStyle}>
        <h2 style={heading}>Animation</h2>
        <h3 style={{ ...heading, fontSize: 'var(--text-base)', borderBottom: 'none', marginBottom: '0.5rem' }}>
          Durations
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.5rem' }}>
          {durations.map((d) => (
            <div
              key={d.token}
              style={{
                padding: '0.5rem 1rem',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                fontFamily: 'var(--font-family-mono)',
                fontSize: 'var(--text-sm)',
              }}
            >
              {d.label}
            </div>
          ))}
        </div>

        <h3 style={{ ...heading, fontSize: 'var(--text-base)', borderBottom: 'none', marginBottom: '0.5rem' }}>
          Easings
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
          {easings.map((e) => (
            <div
              key={e.token}
              style={{
                padding: '0.75rem 1rem',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                textAlign: 'center',
              }}
            >
              <div style={{ fontFamily: 'var(--font-family)', fontSize: 'var(--text-sm)', fontWeight: 500 }}>
                {e.label}
              </div>
              <div style={label}>{e.token}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ================================================================== */

const meta: Meta = {
  title: 'Tokens/Design Tokens',
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => <TokensPage />,
};

export const Inverted: Story = {
  render: () => <TokensPage />,
  decorators: [
    (Story) => (
      <div data-theme="inverted">
        <Story />
      </div>
    ),
  ],
};

export const SideBySide: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
      <div>
        <TokensPage />
      </div>
      <div data-theme="inverted">
        <TokensPage />
      </div>
    </div>
  ),
  parameters: {
    layout: 'fullscreen',
  },
};
