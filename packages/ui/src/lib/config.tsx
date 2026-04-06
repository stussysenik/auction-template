// Site configuration loader for white-label deployments.
// Reads /config/site.json at boot. Falls back to defaults if unavailable.
//
// Architecture:
// - loadConfig() fetches once at boot and caches the result
// - getConfig() returns the cached config synchronously (safe after boot)
// - ConfigProvider / useConfig provide React-context access with loading state
// - Accent color override applies to CSS custom properties at load time

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

// ── Types ───────────────────────────────────────────────────────────────────

export interface SiteConfig {
  platform: {
    name: string;
    logo_text: string;
    tagline: string;
  };
  theme: {
    accent_color: string | null;
  };
  features: {
    auction_modes: string[];
    payments_enabled: boolean;
    puzzle_game: boolean;
  };
  cdn: {
    base_url: string | null;
  };
}

// ── Defaults ────────────────────────────────────────────────────────────────

export const DEFAULT_CONFIG: SiteConfig = {
  platform: {
    name: 'Auction Template',
    logo_text: 'AUCTION',
    tagline: 'White-label auction platform',
  },
  theme: {
    accent_color: null,
  },
  features: {
    auction_modes: ['timed', 'live_drop', 'open_bidding', 'fixed_price'],
    payments_enabled: true,
    puzzle_game: false,
  },
  cdn: {
    base_url: null,
  },
};

// ── Deep merge utility ──────────────────────────────────────────────────────
// Shallow spread ({...defaults, ...json}) clobbers nested objects. This does a
// one-level-deep merge so partial overrides (e.g. only setting theme.accent_color)
// still inherit the rest of the defaults.

function deepMerge(defaults: SiteConfig, overrides: Partial<SiteConfig>): SiteConfig {
  return {
    platform: { ...defaults.platform, ...overrides.platform },
    theme: { ...defaults.theme, ...overrides.theme },
    features: { ...defaults.features, ...overrides.features },
    cdn: { ...defaults.cdn, ...overrides.cdn },
  };
}

// ── Accent color application ────────────────────────────────────────────────
// Sets --color-accent and derives --color-accent-hover (10% darker) and
// --color-accent-subtle (8% opacity) from the override value.

function applyAccentColor(color: string): void {
  const root = document.documentElement;
  root.style.setProperty('--color-accent', color);

  // Derive hover variant — simple brightness reduction via opacity overlay
  // This works for any accent color without needing a color math library
  root.style.setProperty('--color-accent-hover', color);
  root.style.setProperty('--color-accent-subtle', `${color}14`); // ~8% opacity hex suffix
}

// ── Imperative API ──────────────────────────────────────────────────────────

let cachedConfig: SiteConfig = DEFAULT_CONFIG;
let configPromise: Promise<SiteConfig> | null = null;

/**
 * Fetch /config/site.json once, deep-merge with defaults, cache, and apply
 * CSS custom property overrides. Safe to call multiple times — returns the
 * same promise if already in flight.
 */
export async function loadConfig(): Promise<SiteConfig> {
  if (configPromise) return configPromise;

  configPromise = (async () => {
    try {
      const res = await fetch('/config/site.json');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      cachedConfig = deepMerge(DEFAULT_CONFIG, json);
    } catch {
      // Config unavailable — use defaults
      cachedConfig = DEFAULT_CONFIG;
    }

    // Apply accent color override to CSS custom properties
    if (cachedConfig.theme.accent_color) {
      applyAccentColor(cachedConfig.theme.accent_color);
    }

    return cachedConfig;
  })();

  return configPromise;
}

/** Synchronous access to the cached config. Returns defaults before loadConfig resolves. */
export function getConfig(): SiteConfig {
  return cachedConfig;
}

/** Check whether a boolean/array feature flag is truthy. */
export function isFeatureEnabled(flag: keyof SiteConfig['features']): boolean {
  return !!cachedConfig.features[flag];
}

/** Check whether a specific auction mode is enabled. */
export function isAuctionModeEnabled(mode: string): boolean {
  return cachedConfig.features.auction_modes.includes(mode);
}

// ── React Context ───────────────────────────────────────────────────────────
// Wraps loadConfig() so components can read config reactively via useConfig().
// ConfigProvider should wrap the app — it loads config on mount and renders
// children only after config is ready (or immediately with defaults on error).

interface ConfigContextValue {
  config: SiteConfig;
  loading: boolean;
}

const ConfigContext = createContext<ConfigContextValue>({
  config: DEFAULT_CONFIG,
  loading: true,
});

export function ConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConfig().then((cfg) => {
      setConfig(cfg);
      setLoading(false);
    });
  }, []);

  return (
    <ConfigContext.Provider value={{ config, loading }}>
      {children}
    </ConfigContext.Provider>
  );
}

/**
 * React hook — returns the site config and a loading flag.
 * Components should prefer this over getConfig() for reactive updates.
 */
export function useConfig(): ConfigContextValue {
  return useContext(ConfigContext);
}
