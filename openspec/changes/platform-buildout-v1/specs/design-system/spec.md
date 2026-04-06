## MODIFIED Requirements

### Requirement: Glyph Design System tokens replace Lightning
The design system SHALL evolve from Lightning to the Glyph Design System. The `base.css` token file MUST be updated with the following token changes:

| Token | Old Value | New Value |
|---|---|---|
| `--color-accent` | `#00FF47` | `#39FF14` |
| `--color-accent-hover` | `#00E03F` | `#2EE012` |
| `--color-border` | `#E8E8E8` | `#E0E0E0` |
| `--color-text-secondary` | `#8C8C8C` | `#6B6B6B` |
| `--color-surface-elevated` | `#FFFFFF` | `#EBEBEB` |
| `--radius-sm` | `0px` | `6px` |
| `--radius-md` | `0px` | `10px` |
| `--radius-lg` | `0px` | `14px` |
| `--shadow-sm` | `none` | `0 2px 8px rgba(0,0,0,0.06)` |
| `--shadow-md` | `none` | `0 4px 16px rgba(0,0,0,0.1)` |
| `--shadow-lg` | `none` | `0 -4px 24px rgba(0,0,0,0.12)` |
| `--space-md` | `1rem` | `0.75rem` |

New tokens MUST be added:
- `--radius-xl: 20px`
- `--radius-pill: 999px`

#### Scenario: Glyph tokens applied globally
- **WHEN** the application loads
- **THEN** all components render with Glyph token values (rounded corners, subtle shadows, #39FF14 accent)

#### Scenario: Cards have rounded corners
- **WHEN** an ArtworkCard renders
- **THEN** the card has `border-radius: var(--radius-md)` (10px) instead of 0px

#### Scenario: Elevated surfaces have shadows
- **WHEN** a dialog or dropdown renders
- **THEN** the element has `box-shadow: var(--shadow-md)` for depth

### Requirement: Typography scale matches Glyph
The typography scale SHALL match the Glyph specification: Display 28pt Bold, Title 20pt Semibold, Body 16pt Regular, Caption 13pt Regular, Label 11pt Medium Monospaced.

#### Scenario: Label text renders monospaced
- **WHEN** a label element renders (nav links, badge text, form labels)
- **THEN** the text uses `var(--font-family-mono)` at `var(--text-xs)` (11px) with `font-weight: 500`

### Requirement: Dark mode variant updated
The dark mode `[data-theme="dark"]` variant SHALL be updated to match Glyph tokens, including the new accent color #39FF14 and appropriate shadow values for dark backgrounds.

#### Scenario: Dark mode uses Glyph accent
- **WHEN** dark mode is activated
- **THEN** the accent color is `#39FF14` (or a lighter variant for dark bg visibility)
