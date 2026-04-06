/**
 * ThemeProvider — wraps children in a div that injects CSS custom-property
 * overrides for the active theme.
 *
 * Any component tree placed inside ThemeProvider automatically inherits the
 * theme tokens via CSS cascade, which means a single page can host multiple
 * themes side-by-side (e.g. preview panels, tenant white-label demos).
 *
 * The optional `overrides` prop layers additional CSS custom properties on top
 * of the resolved theme tokens, allowing runtime color customisation without
 * replacing the entire theme.
 *
 * Usage:
 *   <ThemeProvider theme="warm-gallery">
 *     <AuctionRoom />
 *   </ThemeProvider>
 *
 *   <ThemeProvider theme={{ name: 'Custom', tokens: { '--color-bg': '#fff' } }}>
 *     <ArtworkCard />
 *   </ThemeProvider>
 *
 *   <ThemeProvider theme="default" overrides={{ '--color-accent': '#FF5500' }}>
 *     <ArtworkCard />
 *   </ThemeProvider>
 */

import { type ReactNode, useMemo } from 'react';
import { useTheme, type Theme } from '../hooks/useTheme';

interface ThemeProviderProps {
  /** A built-in theme name ("Default", "Warm Gallery", "Dark Mode") or a full
   *  Theme object for custom/tenant overrides. */
  theme?: string | Theme;
  /** Optional partial token overrides layered on top of the theme's tokens.
   *  Useful for runtime colour customisation from admin settings. */
  overrides?: Record<string, string> | null;
  children: ReactNode;
}

export function ThemeProvider({ theme = 'default', overrides, children }: ThemeProviderProps) {
  const { themeTokens } = useTheme(theme);

  // Convert the token map to a React inline style object, layering any
  // runtime overrides on top. CSS custom properties are valid inline style
  // keys in all modern browsers.
  const tokenStyles = useMemo(
    () => {
      const merged = overrides
        ? { ...themeTokens, ...overrides }
        : themeTokens;
      return merged as React.CSSProperties;
    },
    [themeTokens, overrides],
  );

  return (
    <div style={{ minHeight: '100%', ...tokenStyles }}>
      {children}
    </div>
  );
}
