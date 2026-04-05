# admin-theme-settings

Admin UI for live theme customization — font family selection, heading scale, theme picker with live preview.

**Capability**: `admin-theme-settings`
**Service**: React PWA

---

## ADDED Requirements

### Requirement: Admin Theme Settings Page

The system SHALL provide a theme settings page at `/admin/theme` where admins can customize the platform's visual identity.

#### Scenario: Theme picker renders

- **WHEN** an admin navigates to `/admin/theme`
- **THEN** the system SHALL display radio buttons for built-in themes: Default, Warm Gallery, Dark Mode
- **AND** the currently active theme SHALL be pre-selected

#### Scenario: Font family selector

- **WHEN** the admin views the theme settings page
- **THEN** the system SHALL display heading font options: "Sans-serif" (system stack), "Serif" (Playfair Display), "Monospace" (system mono)
- **AND** selecting a font SHALL update the live preview immediately

#### Scenario: Heading scale slider

- **WHEN** the admin adjusts the heading scale slider
- **THEN** the system SHALL multiply all heading font-size tokens by the selected factor (range 0.8x to 1.2x)
- **AND** the live preview SHALL reflect the change immediately

#### Scenario: Live preview panel

- **WHEN** the admin changes any theme setting
- **THEN** a preview panel SHALL render a sample artwork card, heading text, and body text with the current settings applied
- **AND** the preview SHALL update in real-time without page reload

#### Scenario: Apply settings

- **WHEN** the admin clicks "Apply Theme"
- **THEN** the system SHALL save the settings to localStorage and apply them to the entire application via ThemeProvider
- **AND** the page SHALL NOT reload — changes apply via CSS cascade
