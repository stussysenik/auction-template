# Auction Template

White-label live auction platform for artist collectives. Replaces Shopify entirely with custom technology — zero platform tax, 100% artist revenue minus Stripe fees.

## Stack

- **Real-time engine**: Phoenix (Elixir) — WebSocket channels, auction state machine, LiveView
- **Application layer**: Ruby on Rails 8 — admin, artist CRUD, payments, metadata, magic link auth
- **Frontend**: React (Vite) — PWA, design tokens, Storybook, headless components
- **Database**: Shared PostgreSQL — clear ownership boundaries (Rails-owned vs Phoenix-owned tables)
- **Payments**: Stripe Connect — direct artist payouts, escrow pattern
- **Deploy**: Railway (Docker Compose for local dev)

## Auction Modes

- Timed auction (countdown, highest bid wins)
- Live drop (Supreme/Palace-style, first-come-first-served)
- Open bidding (artist closes manually)
- Fixed price (direct purchase)

## Design Direction

MOMA-clean, Cargo-template aesthetic. Black and white. Typography-first. Native CSS. GPU animations. White-label identity system.

## Testing

- Playwright E2E (Page Object Model)
- Cypress component tests
- Storybook visual regression
- Semantic release versioning

## Constraints

- Must handle flash-sale traffic spikes (Supreme/Palace-grade reliability)
- Progressive artist autonomy (self-management tools)
- 32-color CIELAB extraction per artwork
- Figma MCP SVG/vector layers for design iteration
- Boneyard skeleton loading states
