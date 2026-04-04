# Lessons Learned

## Session: 2026-04-04 — Full Platform Scaffold

### Rails ↔ Phoenix shared DB: timestamp column names
- Rails uses `created_at`/`updated_at`, Ecto defaults to `inserted_at`/`updated_at`
- **Fix**: Use `timestamps(inserted_at: :created_at)` in read-only Phoenix schemas for Rails tables

### Rails ↔ Phoenix shared DB: schema_migrations conflict
- Both Rails and Ecto create a `schema_migrations` table with different column schemas
- **Fix**: Set `migration_source: "ecto_schema_migrations"` in Phoenix Repo config

### Phoenix Ecto migrations: avoid FK references to Rails-owned tables
- `references(:artworks)` in Phoenix migrations fails when test DB is created fresh (Rails tables don't exist yet)
- **Fix**: Use `add :artwork_id, :bigint, null: false` instead of `references()` for cross-service tables

### Ecto utc_datetime and microseconds
- `DateTime.utc_now()` includes microseconds, but Ecto's `:utc_datetime` type rejects them
- **Fix**: Always truncate: `DateTime.utc_now() |> DateTime.truncate(:second)`

### MiniMagick 5.x API change
- `MiniMagick::Tool::Convert.new` requires arguments in newer versions
- **Fix**: Use shell command `system("magick ...")` for test image generation, or use `MiniMagick::Image` API

### Rails API-only + cookies
- API-only Rails apps don't include cookie middleware by default
- **Fix**: Add `config.middleware.use ActionDispatch::Cookies` in application.rb

### ENV vars in test
- Services that `ENV.fetch("AUTH_SECRET")` will fail in test without the env var
- **Fix**: Always set required env vars in test runner or use `climate_control` gem

### Parallel agent strategy
- 12 agents across 5 layers worked well with clear directory boundaries
- Phoenix agents: `services/phoenix/`
- Rails agents: `services/rails/`
- React agents: `packages/ui/`
- E2E agents: `e2e/`
- No conflicts when agents stay in their lane
