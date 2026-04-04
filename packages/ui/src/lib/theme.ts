/**
 * Theme utilities for the white-label auction platform.
 *
 * Themes work via the `data-theme` attribute on <html>.
 * The design tokens in `tokens/base.css` define CSS custom properties
 * that respond to `[data-theme="inverted"]` (and any future themes).
 *
 * Usage:
 *   setTheme('inverted')  // activate inverted (dark) theme
 *   setTheme(null)         // revert to default light theme
 *   getTheme()             // returns current theme name or null
 */

export function setTheme(themeName: string | null) {
  if (themeName) {
    document.documentElement.setAttribute('data-theme', themeName);
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
}

export function getTheme(): string | null {
  return document.documentElement.getAttribute('data-theme');
}
