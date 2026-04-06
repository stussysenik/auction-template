/**
 * useTheme — resolves a named or inline theme to its CSS custom-property tokens.
 *
 * Three built-in themes ship with the platform. Tenants can also pass a full
 * Theme object at runtime (e.g. loaded from their own API) and it will be
 * validated and applied exactly the same way.
 *
 * On initialisation the hook checks localStorage for a saved `auction-theme-settings`
 * entry and restores the persisted theme name, heading font, and heading scale so
 * the admin's choices survive page reloads.
 *
 * Usage:
 *   const { currentTheme, themeTokens, applyTheme, availableThemes } = useTheme();
 *   applyTheme('warm-gallery');          // built-in by name
 *   applyTheme({ name: 'Custom', tokens: { '--color-bg': '#fff' } }); // inline
 *   applyTheme('default', { headingFont: 'serif', headingScale: 1.1 });
 */

import { useState, useCallback } from 'react';
import defaultJson from '../themes/default.json';
import warmGalleryJson from '../themes/warm-gallery.json';
import darkModeJson from '../themes/dark-mode.json';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type Theme = {
  name: string;
  description?: string;
  tokens: Record<string, string>;
};

/**
 * Options that augment an applied theme with typography overrides.
 * These are stored in localStorage alongside the theme name.
 */
export type ThemeOptions = {
  /** Which heading font stack to use. */
  headingFont?: 'sans' | 'serif' | 'mono';
  /** Multiplier for heading sizes, applied via --heading-scale. Range: 0.8 – 1.2 */
  headingScale?: number;
};

/**
 * Shape of the object persisted to localStorage under `auction-theme-settings`.
 */
type PersistedSettings = {
  theme: string;
  headingFont?: 'sans' | 'serif' | 'mono';
  headingScale?: number;
};

// ---------------------------------------------------------------------------
// Built-in registry
// The map keys are the normalised lookup form: lowercase with spaces replaced
// by hyphens, so both "Warm Gallery" and "warm-gallery" resolve identically.
// ---------------------------------------------------------------------------

const BUILT_IN_THEMES: Record<string, Theme> = {
  'default': defaultJson as Theme,
  'warm-gallery': warmGalleryJson as Theme,
  'dark-mode': darkModeJson as Theme,
};

const STORAGE_KEY = 'auction-theme-settings';

/**
 * Font stacks for each heading font option.
 * `sans` mirrors the default --font-family so it is intentionally neutral.
 */
const FONT_STACKS: Record<'sans' | 'serif' | 'mono', string> = {
  sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  serif: '"Playfair Display", Georgia, "Times New Roman", serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
};

/**
 * Normalise a theme name to its registry key.
 * "Warm Gallery" → "warm-gallery", "Dark Mode" → "dark-mode"
 */
function normalise(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, '-');
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

/**
 * validateTheme — checks that a Theme object is structurally sound:
 *   - `name` must be a non-empty string
 *   - `tokens` must be a plain object
 *   - every key in `tokens` must start with `--`
 *
 * Returns `true` when the theme is valid, `false` otherwise.
 */
export function validateTheme(theme: unknown): theme is Theme {
  if (!theme || typeof theme !== 'object') return false;
  const t = theme as Record<string, unknown>;

  if (typeof t['name'] !== 'string' || t['name'].trim() === '') return false;
  if (!t['tokens'] || typeof t['tokens'] !== 'object' || Array.isArray(t['tokens'])) return false;

  const tokens = t['tokens'] as Record<string, unknown>;
  return Object.keys(tokens).every((k) => k.startsWith('--'));
}

// ---------------------------------------------------------------------------
// LocalStorage helpers
// ---------------------------------------------------------------------------

function readPersistedSettings(): PersistedSettings | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedSettings;
  } catch {
    return null;
  }
}

/**
 * Build a merged token map from a base theme plus optional typography overrides.
 * Returns a new object — never mutates the source theme.
 */
function buildTokens(
  base: Theme,
  options?: ThemeOptions,
): Record<string, string> {
  const tokens = { ...base.tokens };

  if (options?.headingFont) {
    tokens['--font-family-heading'] = FONT_STACKS[options.headingFont];
  }

  if (options?.headingScale !== undefined) {
    tokens['--heading-scale'] = String(options.headingScale);
  }

  return tokens;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useTheme(initialTheme: string | Theme = 'default') {
  /**
   * Resolve the initial theme, preferring a saved localStorage entry when the
   * caller did not provide an explicit non-default starting theme.
   */
  const resolveInitial = (): { theme: Theme; options: ThemeOptions } => {
    // Check for persisted settings first (only when no override was passed by
    // the caller, i.e. the caller used the default 'default' string).
    const saved = readPersistedSettings();

    if (saved && typeof initialTheme === 'string' && normalise(initialTheme) === 'default') {
      const found = BUILT_IN_THEMES[normalise(saved.theme)] ?? BUILT_IN_THEMES['default']!;
      return {
        theme: found,
        options: {
          headingFont: saved.headingFont,
          headingScale: saved.headingScale,
        },
      };
    }

    if (typeof initialTheme === 'string') {
      return {
        theme: BUILT_IN_THEMES[normalise(initialTheme)] ?? BUILT_IN_THEMES['default']!,
        options: {},
      };
    }

    return {
      theme: validateTheme(initialTheme) ? initialTheme : BUILT_IN_THEMES['default']!,
      options: {},
    };
  };

  const initial = resolveInitial();

  const [activeTheme, setActiveTheme] = useState<Theme>(initial.theme);
  const [activeOptions, setActiveOptions] = useState<ThemeOptions>(initial.options);
  const [overrides, setOverrides] = useState<Record<string, string> | null>(null);

  /**
   * applyTheme — switch the active theme, with optional typography overrides.
   *
   * @param nameOrJson - A built-in theme name (case-insensitive, kebab-case
   *   normalised) or a full Theme object. Invalid input is silently ignored.
   * @param options - Optional heading font and scale overrides.
   */
  const applyTheme = useCallback((nameOrJson: string | Theme, options?: ThemeOptions) => {
    let resolved: Theme | undefined;

    if (typeof nameOrJson === 'string') {
      resolved = BUILT_IN_THEMES[normalise(nameOrJson)];
    } else if (validateTheme(nameOrJson)) {
      resolved = nameOrJson;
    }

    if (!resolved) return;

    setActiveTheme(resolved);
    setActiveOptions(options ?? {});
  }, []);

  /**
   * applyOverrides — merge partial token overrides on top of the current base theme.
   * Pass `null` to clear all overrides and revert to the base theme tokens.
   *
   * @param tokenOverrides - A map of CSS custom property names to values, or null
   *   to clear. Keys must start with `--`.
   */
  const applyOverrides = useCallback((tokenOverrides: Record<string, string> | null) => {
    setOverrides(tokenOverrides);
  }, []);

  // Merge base tokens with any active typography overrides, then layer
  // runtime overrides on top.
  const baseTokens = buildTokens(activeTheme, activeOptions);
  const themeTokens = overrides ? { ...baseTokens, ...overrides } : baseTokens;

  return {
    /** The display name of the currently active theme, e.g. "Warm Gallery". */
    currentTheme: activeTheme.name,
    /** The CSS custom-property map for the active theme (including font/scale overrides). */
    themeTokens,
    /** Switch to a different theme by name or inline Theme object. */
    applyTheme,
    /**
     * Merge partial token overrides on top of the current base theme.
     * Pass `null` to clear overrides and revert to base theme tokens.
     */
    applyOverrides,
    /** Names of all built-in themes. */
    availableThemes: Object.values(BUILT_IN_THEMES).map((t) => t.name),
    /** Currently active typography options. */
    activeOptions,
    /** Currently active token overrides (null when none). */
    activeOverrides: overrides,
  };
}
