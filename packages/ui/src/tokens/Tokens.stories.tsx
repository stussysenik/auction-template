/**
 * Tokens.stories.tsx — Visual documentation for every Glyph design token.
 *
 * Glyph palette: white background (#FFFFFF), monochrome grays, electric
 * neon green (#39FF14) accent. Radii use a 6/10/14/20/999 scale. Shadows
 * use soft depth (Glyph system). Typography uses -apple-system stack for
 * body and SF Mono for code.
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

/* ---------- Color tokens — Glyph palette ----------
 * Light: #FFFFFF bg, #F7F7F7 surface, monochrome grays, #39FF14 accent
 * Dark variant: #0A0A0A bg, #141414 surface, same green accent
 */
const colors = [
  { token: '--color-bg', name: 'Background', hint: '#FFFFFF / #0A0A0A' },
  { token: '--color-surface', name: 'Surface', hint: '#F7F7F7 / #141414' },
  { token: '--color-surface-elevated', name: 'Surface Elevated', hint: '#EBEBEB / #1A1A1A' },
  { token: '--color-text', name: 'Text', hint: '#1A1A1A / #F0F0F0' },
  { token: '--color-text-secondary', name: 'Text Secondary', hint: '#6B6B6B' },
  { token: '--color-text-tertiary', name: 'Text Tertiary', hint: '#B3B3B3 / #555555' },
  { token: '--color-border', name: 'Border', hint: '#E0E0E0 / #2A2A2A' },
  { token: '--color-border-strong', name: 'Border Strong', hint: '#D0D0D0 / #404040' },
  { token: '--color-accent', name: 'Accent — Electric Neon Green', hint: '#39FF14' },
  { token: '--color-accent-hover', name: 'Accent Hover', hint: '#33E612 / #4DFF2E' },
  { token: '--color-bid-highlight', name: 'Bid Highlight', hint: '#39FF14' },
  { token: '--color-error', name: 'Error', hint: '#DC2626' },
  { token: '--color-success', name: 'Success', hint: '#39FF14' },
  { token: '--color-skeleton', name: 'Skeleton', hint: '#F0F0F0 / #1A1A1A' },
  { token: '--color-skeleton-shimmer', name: 'Skeleton Shimmer', hint: '#E8E8E8 / #2A2A2A' },
];

function ColorSwatch({ token, name, hint }: { token: string; name: string; hint: string }) {
  return (
    <div style={{ width: 140, textAlign: 'center' }}>
      <div
        style={{
          width: 80,
          height: 80,
          borderRadius: 'var(--radius-sm)',
          backgroundColor: `var(${token})`,
          border: '1px solid var(--color-border)',
          margin: '0 auto',
        }}
      />
      <div style={{ ...label, fontWeight: 500, marginTop: '0.5rem', color: 'var(--color-text)' }}>
        {name}
      </div>
      <div style={label}>{token}</div>
      <div style={{ ...label, opacity: 0.6, fontSize: '0.625rem' }}>{hint}</div>
    </div>
  );
}

/* ---------- Typography scale — Glyph system ----------
 * Base: -apple-system stack. Scale uses fixed rem values (not major-third ratio).
 * New tokens: --text-hero (80px), --letter-spacing-label, --font-weight-black
 */
const typeScale = [
  { token: '--text-hero', label: 'hero (80px)', note: 'new' },
  { token: '--text-3xl', label: '3xl (56px)' },
  { token: '--text-2xl', label: '2xl (40px)' },
  { token: '--text-xl', label: 'xl (32px)' },
  { token: '--text-lg', label: 'lg (24px)' },
  { token: '--text-md', label: 'md (20px)' },
  { token: '--text-base', label: 'base (16px)' },
  { token: '--text-sm', label: 'sm (13px)' },
  { token: '--text-xs', label: 'xs (11px)' },
];

/* ---------- Spacing scale ---------- */
const spaces = [
  { token: '--space-xs', label: 'xs (4px)', px: 4 },
  { token: '--space-sm', label: 'sm (8px)', px: 8 },
  { token: '--space-md', label: 'md (12px)', px: 12 },
  { token: '--space-lg', label: 'lg (24px)', px: 24 },
  { token: '--space-xl', label: 'xl (32px)', px: 32 },
  { token: '--space-2xl', label: '2xl (48px)', px: 48 },
  { token: '--space-3xl', label: '3xl (64px)', px: 64 },
  { token: '--space-4xl', label: '4xl (96px)', px: 96 },
];

/* ---------- Elevation — soft depth, Glyph system ----------
 * Glyph uses subtle box-shadows for visual depth and layering.
 * Small for cards, medium for modals, large for sticky headers.
 */
const shadows = [
  { token: '--shadow-sm', label: 'Small', value: '0 2px 8px rgba(0,0,0,0.06)' },
  { token: '--shadow-md', label: 'Medium', value: '0 4px 16px rgba(0,0,0,0.1)' },
  { token: '--shadow-lg', label: 'Large', value: '0 -4px 24px rgba(0,0,0,0.12)' },
];

/* ---------- Border Radius — Glyph radius scale ----------
 * Progressive rounding: sm for inputs, md for cards, lg for panels, xl for
 * hero sections, pill for tags and badges.
 */
const radii = [
  { token: '--radius-sm', label: 'sm — 6px' },
  { token: '--radius-md', label: 'md — 10px' },
  { token: '--radius-lg', label: 'lg — 14px' },
  { token: '--radius-xl', label: 'xl — 20px' },
  { token: '--radius-pill', label: 'pill — 999px' },
];

/* ---------- Animation easings ---------- */
const easings = [
  { token: '--ease-out', label: 'Ease Out' },
  { token: '--ease-in-out', label: 'Ease In-Out' },
  { token: '--ease-spring', label: 'Ease Spring' },
];

const durations = [
  { token: '--duration-instant', label: 'Instant (0ms)' },
  { token: '--duration-fast', label: 'Fast (120ms)' },
  { token: '--duration-base', label: 'Base (240ms)' },
  { token: '--duration-slow', label: 'Slow (400ms)' },
  { token: '--duration-image-reveal', label: 'Image Reveal (300ms)' },
  { token: '--duration-theme-switch', label: 'Theme Switch (150ms)' },
];

/* ================================================================== */

function TokensPage() {
  return (
    <div style={{ padding: 'var(--space-xl)', backgroundColor: 'var(--color-bg)', minHeight: '100vh' }}>
      {/* Colors */}
      <section style={sectionStyle}>
        <h2 style={heading}>Color — Glyph Palette</h2>
        <p style={{ ...label, marginBottom: '1.5rem', fontSize: 'var(--text-sm)' }}>
          Light: #FFFFFF background, monochrome grays, #39FF14 electric neon green accent.
          Dark variant inverts the surface stack while keeping the same green.
        </p>
        <div style={grid}>
          {colors.map((c) => (
            <ColorSwatch key={c.token} {...c} />
          ))}
        </div>
      </section>

      {/* Typography */}
      <section style={sectionStyle}>
        <h2 style={heading}>Typography — -apple-system Stack</h2>
        {typeScale.map((t) => (
          <div key={t.token} style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'baseline', gap: '1rem' }}>
            <span
              style={{
                fontSize: `var(${t.token})`,
                fontWeight: 'var(--font-weight-bold)',
                lineHeight: 'var(--line-height-heading)',
                fontFamily: 'var(--font-family)',
                letterSpacing: 'var(--letter-spacing-heading)',
              }}
            >
              Auction
            </span>
            <span style={label}>{t.label}</span>
            <span style={{ ...label, opacity: 0.6 }}>{t.token}</span>
            {t.note && (
              <span
                style={{
                  ...label,
                  backgroundColor: 'var(--color-accent)',
                  color: '#1A1A1A',
                  padding: '1px 6px',
                  fontSize: '0.625rem',
                  fontWeight: 700,
                  letterSpacing: 'var(--letter-spacing-label)',
                  textTransform: 'uppercase',
                }}
              >
                {t.note}
              </span>
            )}
          </div>
        ))}
        <div style={{ marginTop: '1.5rem' }}>
          <h3 style={{ ...heading, fontSize: 'var(--text-base)', borderBottom: 'none', marginBottom: '0.5rem' }}>
            Font Weights
          </h3>
          <div style={{ display: 'flex', gap: '2rem', fontFamily: 'var(--font-family)', fontSize: 'var(--text-md)' }}>
            <span style={{ fontWeight: 400 }}>Normal (400) — --font-weight-normal</span>
            <span style={{ fontWeight: 500 }}>Medium (500) — --font-weight-medium</span>
            <span style={{ fontWeight: 700 }}>Bold (700) — --font-weight-bold</span>
            <span style={{ fontWeight: 900 }}>Black (900) — --font-weight-black</span>
          </div>
        </div>
        <div style={{ marginTop: '1.5rem' }}>
          <h3 style={{ ...heading, fontSize: 'var(--text-base)', borderBottom: 'none', marginBottom: '0.5rem' }}>
            Letter Spacing
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontFamily: 'var(--font-family)', fontSize: 'var(--text-base)' }}>
            <div>
              <span style={{ letterSpacing: 'var(--letter-spacing-heading)' }}>Heading — tight (-0.04em)</span>
              <span style={label}> --letter-spacing-heading</span>
            </div>
            <div>
              <span style={{ letterSpacing: 'var(--letter-spacing-body)' }}>Body — normal (0)</span>
              <span style={label}> --letter-spacing-body</span>
            </div>
            <div>
              <span style={{ letterSpacing: 'var(--letter-spacing-label)', textTransform: 'uppercase', fontSize: 'var(--text-sm)' }}>LABEL — WIDE (0.12em)</span>
              <span style={label}> --letter-spacing-label</span>
            </div>
          </div>
        </div>
        <div style={{ marginTop: '1.5rem' }}>
          <h3 style={{ ...heading, fontSize: 'var(--text-base)', borderBottom: 'none', marginBottom: '0.5rem' }}>
            Mono Stack — SF Mono
          </h3>
          <div style={{ fontFamily: 'var(--font-family-mono)', fontSize: 'var(--text-base)' }}>
            "SF Mono", SFMono-Regular, ui-monospace, Menlo, monospace — --font-family-mono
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
        <h2 style={heading}>Elevation — Soft Depth (Glyph)</h2>
        <p style={{ ...label, marginBottom: '1rem', fontSize: 'var(--text-sm)' }}>
          Shadow tokens provide subtle depth layering. Small for cards, medium for
          modals, large for sticky headers and overlays.
        </p>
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
                <div style={{ ...label, color: 'var(--color-accent)', fontWeight: 700 }}>{s.value}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Border Radius */}
      <section style={sectionStyle}>
        <h2 style={heading}>Border Radius — Glyph Scale</h2>
        <p style={{ ...label, marginBottom: '1rem', fontSize: 'var(--text-sm)' }}>
          Progressive radius scale: 6px (sm) for inputs, 10px (md) for cards,
          14px (lg) for panels, 20px (xl) for hero sections, 999px (pill) for tags.
        </p>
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
                borderRadius: 'var(--radius-sm)',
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
                borderRadius: 'var(--radius-sm)',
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

/** Glyph light mode — #FFFFFF bg, #39FF14 electric neon green, Glyph radii, soft shadows */
export const GlyphLight: Story = {
  name: 'Glyph (Light)',
  render: () => <TokensPage />,
};

/** Glyph dark mode — #0A0A0A bg, same #39FF14 green, same Glyph geometry */
export const GlyphDark: Story = {
  name: 'Glyph Dark',
  render: () => <TokensPage />,
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};

/** Side-by-side comparison of both Glyph variants */
export const SideBySide: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
      <div>
        <TokensPage />
      </div>
      <div data-theme="dark">
        <TokensPage />
      </div>
    </div>
  ),
  parameters: {
    layout: 'fullscreen',
  },
};
