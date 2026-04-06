/**
 * AdminThemeSettings — admin panel for customising platform theme, heading font,
 * heading scale, and custom color overrides.
 *
 * Layout: two-column on desktop (controls left, live preview right), stacked on
 * mobile/narrow viewports.
 *
 * Saved settings are persisted to localStorage under the key
 * `auction-theme-settings` as JSON: { theme, headingFont, headingScale, customColors }.
 *
 * The live preview is wrapped in a ThemeProvider so it reflects changes
 * immediately without affecting the rest of the page.
 *
 * Custom Colors section renders 5 ColorPicker instances for the core design
 * tokens. ContrastBadge indicators show WCAG AA compliance for text pairings.
 * Export/Import buttons allow saving and restoring full theme configurations.
 */

import { useState, useCallback, useRef } from 'react';
import { ThemeProvider } from '../../components/ThemeProvider';
import { ColorPicker } from '../../primitives/ColorPicker';
import { ContrastBadge } from '../../primitives/ContrastBadge';
import { validateTheme } from '../../hooks/useTheme';
import styles from './AdminThemeSettings.module.css';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ThemeName = 'default' | 'warm-gallery' | 'dark-mode';
type HeadingFont = 'sans' | 'serif' | 'mono';

/** The 5 customizable color tokens */
type CustomColors = {
  '--color-accent': string;
  '--color-bg': string;
  '--color-text': string;
  '--color-surface': string;
  '--color-border': string;
};

interface ThemeSettings {
  theme: ThemeName;
  headingFont: HeadingFont;
  headingScale: number;
  customColors: CustomColors | null;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'auction-theme-settings';

/**
 * Base color tokens for the three built-in themes.
 * Used to pre-populate custom color pickers and as the reset target.
 */
const BASE_COLORS: Record<ThemeName, CustomColors> = {
  'default': {
    '--color-accent': '#000000',
    '--color-bg': '#FFFFFF',
    '--color-text': '#000000',
    '--color-surface': '#FFFFFF',
    '--color-border': '#E5E5E5',
  },
  'warm-gallery': {
    '--color-accent': '#8B4513',
    '--color-bg': '#FAF7F2',
    '--color-text': '#2C1810',
    '--color-surface': '#F5F0E8',
    '--color-border': '#D4C5B5',
  },
  'dark-mode': {
    '--color-accent': '#BB86FC',
    '--color-bg': '#121212',
    '--color-text': '#E0E0E0',
    '--color-surface': '#1E1E1E',
    '--color-border': '#333333',
  },
};

/** Labels shown above each ColorPicker, keyed by token name */
const COLOR_LABELS: Record<keyof CustomColors, string> = {
  '--color-accent': 'Accent',
  '--color-bg': 'Background',
  '--color-text': 'Text',
  '--color-surface': 'Surface',
  '--color-border': 'Border',
};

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
        customColors: parsed.customColors ?? null,
      };
    }
  } catch {
    // ignore parse errors — fall through to defaults
  }
  return { theme: 'default', headingFont: 'sans', headingScale: 1.0, customColors: null };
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
      // Layer custom color overrides on top of base theme tokens
      ...(settings.customColors ?? {}),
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
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Temporary state while the user is tweaking — preview updates live.
  const previewTheme = buildPreviewTheme(settings);

  /** Resolve current effective colors: custom overrides layered on base */
  const effectiveColors: CustomColors = {
    ...BASE_COLORS[settings.theme],
    ...(settings.customColors ?? {}),
  };

  // -----------------------------------------------------------------------
  // Handlers
  // -----------------------------------------------------------------------

  /** Switch base theme and clear custom overrides (task 4.6) */
  const setTheme = useCallback((theme: ThemeName) => {
    setSettings((s) => ({ ...s, theme, customColors: null }));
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

  /** Update a single custom color token */
  const setCustomColor = useCallback((token: keyof CustomColors, hex: string) => {
    setSettings((s) => ({
      ...s,
      customColors: {
        ...BASE_COLORS[s.theme],
        ...(s.customColors ?? {}),
        [token]: hex,
      },
    }));
    setSaved(false);
  }, []);

  /** Reset a single color token back to the base theme default */
  const resetSingleColor = useCallback((token: keyof CustomColors) => {
    setSettings((s) => {
      if (!s.customColors) return s;
      const next = { ...s.customColors };
      delete (next as Record<string, string>)[token];
      // If no overrides remain, clear customColors entirely
      const hasOverrides = Object.keys(next).some(
        (k) => next[k as keyof CustomColors] !== BASE_COLORS[s.theme][k as keyof CustomColors],
      );
      return { ...s, customColors: hasOverrides ? next as CustomColors : null };
    });
    setSaved(false);
  }, []);

  /** Reset all custom color overrides back to base theme (task 4.3) */
  const resetAllColors = useCallback(() => {
    setSettings((s) => ({ ...s, customColors: null }));
    setSaved(false);
  }, []);

  /** Persist settings to localStorage (task 4.5) */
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

  /** Export current theme as JSON file download (task 5.1) */
  const handleExport = useCallback(() => {
    const merged = buildPreviewTheme(settings);
    const exportPayload = {
      name: `${settings.theme}-custom`,
      description: `Custom theme based on ${settings.theme}`,
      tokens: merged.tokens,
    };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'custom-theme.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [settings]);

  /** Import theme from JSON file (task 5.2) */
  const handleImport = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setImportError(null);
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result as string);
          if (!validateTheme(parsed)) {
            setImportError('Invalid theme file: missing name or tokens.');
            return;
          }
          const tokens = parsed.tokens as Record<string, string>;
          // Extract the 5 customizable tokens into the color pickers
          const imported: CustomColors = {
            '--color-accent': tokens['--color-accent'] ?? BASE_COLORS[settings.theme]['--color-accent'],
            '--color-bg': tokens['--color-bg'] ?? BASE_COLORS[settings.theme]['--color-bg'],
            '--color-text': tokens['--color-text'] ?? BASE_COLORS[settings.theme]['--color-text'],
            '--color-surface': tokens['--color-surface'] ?? BASE_COLORS[settings.theme]['--color-surface'],
            '--color-border': tokens['--color-border'] ?? BASE_COLORS[settings.theme]['--color-border'],
          };
          setSettings((s) => ({ ...s, customColors: imported }));
          setSaved(false);
        } catch {
          setImportError('Could not parse file. Ensure it is valid JSON.');
        }
      };
      reader.readAsText(file);

      // Reset file input so re-selecting the same file triggers onChange
      if (fileInputRef.current) fileInputRef.current.value = '';
    },
    [settings.theme],
  );

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------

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

          {/* Custom Colors (tasks 4.1, 4.2, 4.3) */}
          <section className={styles.section} aria-labelledby="custom-colors-label">
            <p id="custom-colors-label" className={styles.sectionLabel}>Custom Colors</p>
            <div className={styles.colorGrid}>
              {(Object.keys(COLOR_LABELS) as (keyof CustomColors)[]).map((token) => (
                <ColorPicker
                  key={token}
                  label={COLOR_LABELS[token]}
                  value={effectiveColors[token]}
                  onChange={(hex) => setCustomColor(token, hex)}
                  onReset={
                    settings.customColors?.[token] !== undefined
                      ? () => resetSingleColor(token)
                      : undefined
                  }
                />
              ))}
            </div>

            {/* Contrast badges for text pairings (task 4.2) */}
            <div className={styles.contrastRow}>
              <div className={styles.contrastItem}>
                <span className={styles.contrastLabel}>Text on Background</span>
                <ContrastBadge
                  foreground={effectiveColors['--color-text']}
                  background={effectiveColors['--color-bg']}
                />
              </div>
              <div className={styles.contrastItem}>
                <span className={styles.contrastLabel}>Text on Surface</span>
                <ContrastBadge
                  foreground={effectiveColors['--color-text']}
                  background={effectiveColors['--color-surface']}
                />
              </div>
            </div>

            {/* Reset all button (task 4.3) */}
            {settings.customColors && (
              <button
                type="button"
                onClick={resetAllColors}
                className={styles.resetAllButton}
              >
                Reset All Colors
              </button>
            )}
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

          {/* Apply button + Export/Import (tasks 5.1, 5.2) */}
          <div className={styles.actionRow}>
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

          <div className={styles.exportImportRow}>
            <button
              type="button"
              onClick={handleExport}
              className={styles.secondaryButton}
            >
              Export Theme
            </button>
            <label className={styles.secondaryButton}>
              Import Theme
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImport}
                className={styles.hiddenFileInput}
              />
            </label>
          </div>

          {importError && (
            <div className={styles.importError} role="alert">
              {importError}
            </div>
          )}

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
