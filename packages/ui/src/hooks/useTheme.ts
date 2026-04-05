/**
 * useTheme — resolves a named or inline theme to its CSS custom-property tokens.
 *
 * Three built-in themes ship with the platform. Tenants can also pass a full
 * Theme object at runtime (e.g. loaded from their own API) and it will be
 * validated and applied exactly the same way.
 *
 * Usage:
 *   const { currentTheme, themeTokens, applyTheme, availableThemes } = useTheme();
 *   applyTheme('warm-gallery');          // built-in by name
 *   applyTheme({ name: 'Custom', tokens: { '--color-bg': '#fff' } }); // inline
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
// Hook
// ---------------------------------------------------------------------------

export function useTheme(initialTheme: string | Theme = 'default') {
  const resolveInitial = (): Theme => {
    if (typeof initialTheme === 'string') {
      return BUILT_IN_THEMES[normalise(initialTheme)] ?? BUILT_IN_THEMES['default']!;
    }
    return validateTheme(initialTheme) ? initialTheme : BUILT_IN_THEMES['default']!;
  };

  const [activeTheme, setActiveTheme] = useState<Theme>(resolveInitial);

  /**
   * applyTheme — switch the active theme.
   *
   * @param nameOrJson - A built-in theme name (case-insensitive, kebab-case
   *   normalised) or a full Theme object. Invalid input is silently ignored.
   */
  const applyTheme = useCallback((nameOrJson: string | Theme) => {
    if (typeof nameOrJson === 'string') {
      const found = BUILT_IN_THEMES[normalise(nameOrJson)];
      if (found) setActiveTheme(found);
      return;
    }
    if (validateTheme(nameOrJson)) {
      setActiveTheme(nameOrJson);
    }
  }, []);

  return {
    /** The display name of the currently active theme, e.g. "Warm Gallery". */
    currentTheme: activeTheme.name,
    /** The CSS custom-property map for the active theme. */
    themeTokens: activeTheme.tokens,
    /** Switch to a different theme by name or inline Theme object. */
    applyTheme,
    /** Names of all built-in themes. */
    availableThemes: Object.values(BUILT_IN_THEMES).map((t) => t.name),
  };
}
