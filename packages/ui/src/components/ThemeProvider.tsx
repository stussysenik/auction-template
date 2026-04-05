/**
 * ThemeProvider — wraps children in a div that injects CSS custom-property
 * overrides for the active theme.
 *
 * Any component tree placed inside ThemeProvider automatically inherits the
 * theme tokens via CSS cascade, which means a single page can host multiple
 * themes side-by-side (e.g. preview panels, tenant white-label demos).
 *
 * Usage:
 *   <ThemeProvider theme="warm-gallery">
 *     <AuctionRoom />
 *   </ThemeProvider>
 *
 *   <ThemeProvider theme={{ name: 'Custom', tokens: { '--color-bg': '#fff' } }}>
 *     <ArtworkCard />
 *   </ThemeProvider>
 */

import { type ReactNode, useMemo } from 'react';
import { useTheme, type Theme } from '../hooks/useTheme';

interface ThemeProviderProps {
  /** A built-in theme name ("Default", "Warm Gallery", "Dark Mode") or a full
   *  Theme object for custom/tenant overrides. */
  theme?: string | Theme;
  children: ReactNode;
}

export function ThemeProvider({ theme = 'default', children }: ThemeProviderProps) {
  const { themeTokens } = useTheme(theme);

  // Convert the token map to a React inline style object.
  // CSS custom properties are valid inline style keys in all modern browsers.
  const tokenOverrides = useMemo(
    () => themeTokens as React.CSSProperties,
    [themeTokens],
  );

  return (
    <div style={{ minHeight: '100%', ...tokenOverrides }}>
      {children}
    </div>
  );
}
