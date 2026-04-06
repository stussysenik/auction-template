## ADDED Requirements

### Requirement: Site configuration file
The system SHALL load deployment configuration from a `config/site.json` file at application boot. The config MUST define: platform name, logo text, accent color override, CDN base URL, and feature flags.

#### Scenario: Config file loaded at boot
- **WHEN** the application starts
- **THEN** the system reads `config/site.json` and applies configuration values to the app context

#### Scenario: Missing config file
- **WHEN** `config/site.json` does not exist
- **THEN** the system uses built-in defaults (platform name: "Auction Platform", Glyph accent: #39FF14)

### Requirement: Theme token override from config
The system SHALL allow the site config to override CSS custom property values. The accent color in config MUST be applied as `--color-accent` at runtime.

#### Scenario: Custom accent color configured
- **WHEN** site.json contains `"accent": "#C4A87A"`
- **THEN** the system sets `--color-accent: #C4A87A` on the root element, overriding the Glyph default

### Requirement: Feature flags
The system SHALL support feature flags in site.json that enable or disable platform capabilities: auction modes (timed, drop, open_bidding, fixed_price), payments, and external integrations (puzzle game).

#### Scenario: Disable live drop mode
- **WHEN** site.json contains `"features": { "auction_modes": { "live_drop": false } }`
- **THEN** the live drop auction mode is hidden from the UI and cannot be selected when creating auctions

#### Scenario: Enable puzzle game integration
- **WHEN** site.json contains `"features": { "puzzle_game": { "enabled": true, "url": "/play" } }`
- **THEN** the navigation includes a "Play" link pointing to the puzzle game URL

### Requirement: White-label deployment structure
The system SHALL support a deployment wrapper pattern where an external repository (e.g., mlsc-studio) provides a site.json and content overrides while consuming auction-template as the engine.

#### Scenario: mlsc-studio deployment
- **WHEN** mlsc-studio repo provides `config/site.json` with MLSC Studio branding
- **THEN** the platform renders with MillerScottie branding, content, and enabled features
