/**
 * AdminThemeSettings — admin panel for customising platform theme, heading font,
 * and heading scale.
 *
 * Layout: two-column on desktop (controls left, live preview right), stacked on
 * mobile/narrow viewports.
 *
 * Saved settings are persisted to localStorage under the key
 * `auction-theme-settings` as JSON: { theme, headingFont, headingScale }.
 *
 * The live preview is wrapped in a ThemeProvider so it reflects changes
 * immediately without affecting the rest of the page.
 */

import { useState, useCallback } from 'react';
import { ThemeProvider } from '../../components/ThemeProvider';
import styles from './AdminThemeSettings.module.css';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ThemeName = 'default' | 'warm-gallery' | 'dark-mode';
type HeadingFont = 'sans' | 'serif' | 'mono';

interface ThemeSettings {
  theme: ThemeName;
  headingFont: HeadingFont;
  headingScale: number;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'auction-theme-settings';

/**
 * Representative background / accent pairs for the three built-in themes.
 * Used as colour-dot previews beside each radio button.
 */
const THEME_DOTS: Record<ThemeName, { bg: string; accent: string }> = {
  'default':      { bg: '#FFFFFF', accent: '#000000' },
  'warm-gallery': { bg: '#FAF7F2', accent: '#8B4513' },
  'dark-mode':    { bg: '#121212', accent: '#BB86FC' },
};

const THEME_OPTIONS: { value: ThemeName; label: string }[] = [
  { value: 'default',      label: 'Default'      },
  { value: 'warm-gallery', label: 'Warm Gallery'  },
  { value: 'dark-mode',    label: 'Dark Mode'     },
];

const FONT_OPTIONS: { value: HeadingFont; label: string; previewClass: string; previewText: string }[] = [
  { value: 'sans',  label: 'Sans-serif',                previewClass: styles.fontPreviewSans,  previewText: 'Aa' },
  { value: 'serif', label: 'Serif (Playfair Display)',   previewClass: styles.fontPreviewSerif, previewText: 'Aa' },
  { value: 'mono',  label: 'Monospace',                  previewClass: styles.fontPreviewMono,  previewText: 'Aa' },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function loadSaved(): ThemeSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ThemeSettings>;
      return {
        theme:        parsed.theme        ?? 'default',
        headingFont:  parsed.headingFont  ?? 'sans',
        headingScale: parsed.headingScale ?? 1.0,
      };
    }
  } catch {
    // ignore parse errors — fall through to defaults
  }
  return { theme: 'default', headingFont: 'sans', headingScale: 1.0 };
}

/**
 * Build an inline-style token map for the live preview ThemeProvider.
 * We pass a custom Theme object so the preview reflects the *pending*
 * settings before the user hits Apply.
 */
function buildPreviewTheme(settings: ThemeSettings) {
  const FONT_STACKS: Record<HeadingFont, string> = {
    sans:  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    serif: '"Playfair Display", Georgia, "Times New Roman", serif',
    mono:  'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
  };

  // These colour tokens come from the built-in theme JSONs; replicate the
  // essentials here so the preview ThemeProvider always has a valid token set.
  const BASE_TOKENS: Record<ThemeName, Record<string, string>> = {
    'default': {
      '--color-bg':             '#FFFFFF',
      '--color-surface':        '#FFFFFF',
      '--color-text':           '#000000',
      '--color-text-secondary': '#666666',
      '--color-border':         '#E5E5E5',
      '--color-accent':         '#000000',
    },
    'warm-gallery': {
      '--color-bg':             '#FAF7F2',
      '--color-surface':        '#F5F0E8',
      '--color-text':           '#2C1810',
      '--color-text-secondary': '#6B4C3B',
      '--color-border':         '#D4C5B5',
      '--color-accent':         '#8B4513',
    },
    'dark-mode': {
      '--color-bg':             '#121212',
      '--color-surface':        '#1E1E1E',
      '--color-text':           '#E0E0E0',
      '--color-text-secondary': '#9E9E9E',
      '--color-border':         '#333333',
      '--color-accent':         '#BB86FC',
    },
  };

  return {
    name: settings.theme,
    tokens: {
      ...BASE_TOKENS[settings.theme],
      '--font-family-heading': FONT_STACKS[settings.headingFont],
      '--heading-scale':       String(settings.headingScale),
    },
  };
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function AdminThemeSettings() {
  const [settings, setSettings] = useState<ThemeSettings>(loadSaved);
  const [saved, setSaved] = useState(false);

  // Temporary state while the user is tweaking — preview updates live.
  const previewTheme = buildPreviewTheme(settings);

  const setTheme = useCallback((theme: ThemeName) => {
    setSettings((s) => ({ ...s, theme }));
    setSaved(false);
  }, []);

  const setFont = useCallback((headingFont: HeadingFont) => {
    setSettings((s) => ({ ...s, headingFont }));
    setSaved(false);
  }, []);

  const setScale = useCallback((headingScale: number) => {
    setSettings((s) => ({ ...s, headingScale }));
    setSaved(false);
  }, []);

  const handleApply = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // localStorage may be unavailable in some environments; fail silently.
    }
    setSaved(true);

    // Hide the "Saved" confirmation after 2 s.
    const id = setTimeout(() => setSaved(false), 2000);
    return () => clearTimeout(id);
  }, [settings]);

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Theme Settings</h1>

      <div className={styles.columns}>

        {/* ----------------------------------------------------------------
            Left column: controls
        ---------------------------------------------------------------- */}
        <div className={styles.controls}>

          {/* Theme Picker */}
          <section className={styles.section} aria-labelledby="theme-picker-label">
            <p id="theme-picker-label" className={styles.sectionLabel}>Theme</p>
            <ul className={styles.radioGroup} role="radiogroup" aria-labelledby="theme-picker-label">
              {THEME_OPTIONS.map(({ value, label }) => (
                <li key={value}>
                  <label className={styles.radioItem}>
                    <input
                      type="radio"
                      name="theme"
                      value={value}
                      checked={settings.theme === value}
                      onChange={() => setTheme(value)}
                      className={styles.radioInput}
                    />
                    {/* Two-dot colour preview */}
                    <span
                      className={styles.themeDot}
                      style={{
                        background: THEME_DOTS[value].bg,
                        borderColor: THEME_DOTS[value].accent,
                      }}
                      aria-hidden="true"
                    />
                    <span
                      className={styles.themeDot}
                      style={{ background: THEME_DOTS[value].accent }}
                      aria-hidden="true"
                    />
                    <span className={styles.radioLabel}>{label}</span>
                  </label>
                </li>
              ))}
            </ul>
          </section>

          {/* Heading Font */}
          <section className={styles.section} aria-labelledby="font-picker-label">
            <p id="font-picker-label" className={styles.sectionLabel}>Heading Font</p>
            <ul className={styles.radioGroup} role="radiogroup" aria-labelledby="font-picker-label">
              {FONT_OPTIONS.map(({ value, label, previewClass, previewText }) => (
                <li key={value}>
                  <label className={styles.radioItem}>
                    <input
                      type="radio"
                      name="headingFont"
                      value={value}
                      checked={settings.headingFont === value}
                      onChange={() => setFont(value)}
                      className={styles.radioInput}
                    />
                    <span className={styles.radioLabel}>{label}</span>
                    <span className={`${styles.fontPreview} ${previewClass}`} aria-hidden="true">
                      {previewText}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </section>

          {/* Heading Scale */}
          <section className={styles.section} aria-labelledby="scale-label">
            <p id="scale-label" className={styles.sectionLabel}>Heading Scale</p>
            <div className={styles.rangeRow}>
              <input
                type="range"
                min={0.8}
                max={1.2}
                step={0.05}
                value={settings.headingScale}
                onChange={(e) => setScale(Number(e.target.value))}
                className={styles.rangeInput}
                aria-label={`Heading scale: ${settings.headingScale.toFixed(2)}x`}
              />
              <span className={styles.rangeValue}>
                {settings.headingScale.toFixed(2)}x
              </span>
            </div>
          </section>

          {/* Apply button */}
          <div>
            <button
              type="button"
              onClick={handleApply}
              className={styles.applyButton}
            >
              Apply Theme
            </button>
            {saved && (
              <span className={styles.savedBadge} role="status">
                Saved
              </span>
            )}
          </div>

        </div>

        {/* ----------------------------------------------------------------
            Right column: live preview
        ---------------------------------------------------------------- */}
        <div>
          <p className={styles.columnHeading}>Live Preview</p>
          <div className={styles.preview}>
            <ThemeProvider theme={previewTheme}>
              <div className={styles.previewInner}>
                <h2 className={styles.previewHeading}>Sample Heading</h2>
                <p className={styles.previewBody}>
                  This is body text rendered in the default system font. Artwork
                  descriptions, bid history, and artist bios will use this style
                  throughout the auction platform.
                </p>

                {/* Mini artwork card mockup */}
                <div className={styles.miniCard}>
                  <div className={styles.miniCardImage} aria-hidden="true">
                    Image placeholder
                  </div>
                  <div className={styles.miniCardBody}>
                    <h3 className={styles.miniCardTitle}>Untitled No. 7</h3>
                    <p className={styles.miniCardMeta}>Artist Name · 2024</p>
                    <p className={styles.miniCardBid}>Current bid: $1,200</p>
                  </div>
                </div>
              </div>
            </ThemeProvider>
          </div>
        </div>

      </div>
    </div>
  );
}
