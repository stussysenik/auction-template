defmodule Auction.Repo.Migrations.CreateAuctionTables do
  use Ecto.Migration

  def change do
    # ── auction_auctions ──────────────────────────────────────────────
    # Core auction record. References Rails-owned artworks and artists
    # tables via plain integer foreign keys (no on_delete cascade —
    # Rails owns the lifecycle of those rows).
    create table(:auction_auctions) do
      add :artwork_id, :bigint, null: false
      add :artist_id, :bigint, null: false
      add :mode, :string, null: false
      add :status, :string, null: false, default: "draft"
      add :starting_price_cents, :integer, null: false
      add :currency, :string, default: "USD", size: 3
      add :current_price_cents, :integer
      add :duration_minutes, :integer
      add :starts_at, :utc_datetime
      add :ends_at, :utc_datetime
      add :inventory_count, :integer
      add :min_bid_increment_cents, :integer, default: 100
      add :anti_snipe_seconds, :integer, default: 30
      add :anti_snipe_extension_seconds, :integer, default: 120

      timestamps()
    end

    create index(:auction_auctions, [:artwork_id])
    create index(:auction_auctions, [:artist_id])
    create index(:auction_auctions, [:status])

    # ── auction_bids ──────────────────────────────────────────────────
    # Every bid placed in an auction. user_id is a plain integer FK
    # pointing at the Rails-owned users table.
    create table(:auction_bids) do
      add :auction_id, references(:auction_auctions, on_delete: :delete_all), null: false
      add :user_id, :integer, null: false
      add :amount_cents, :integer, null: false
      add :currency, :string, default: "USD", size: 3
      add :status, :string, default: "active"

      timestamps()
    end

    create index(:auction_bids, [:auction_id])
    create index(:auction_bids, [:user_id])
    create index(:auction_bids, [:auction_id, :amount_cents])

    # ── auction_events ────────────────────────────────────────────────
    # Append-only event log for audit and real-time fan-out.
    # No updated_at — events are immutable once written.
    create table(:auction_events) do
      add :auction_id, references(:auction_auctions, on_delete: :delete_all), null: false
      add :event_type, :string, null: false
      add :metadata, :map, default: %{}
      add :actor_id, :integer

      timestamps(updated_at: false)
    end

    create index(:auction_events, [:auction_id])
    create index(:auction_events, [:event_type])

    # ── auction_watchers ──────────────────────────────────────────────
    # Users watching an auction for real-time notifications.
    # Unique constraint prevents duplicate watches.
    create table(:auction_watchers) do
      add :auction_id, references(:auction_auctions, on_delete: :delete_all), null: false
      add :user_id, :integer, null: false

      timestamps(updated_at: false)
    end

    create unique_index(:auction_watchers, [:auction_id, :user_id])
  end
end
