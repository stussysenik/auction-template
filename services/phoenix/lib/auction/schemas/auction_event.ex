defmodule Auction.Schemas.AuctionEvent do
  @moduledoc """
  Phoenix-owned schema for the `auction_events` table.

  An append-only event log that captures every meaningful thing
  that happens during an auction's lifecycle. Events are immutable
  (no `updated_at` column) and carry a flexible `metadata` map
  for event-specific payloads.

  ## Common event types

  - `state_changed`  — auction transitioned status
  - `bid_placed`     — a valid bid was recorded
  - `bid_rejected`   — a bid failed validation
  - `extended`       — anti-snipe extension triggered
  - `settled`        — final winner determined

  The `actor_id` is optional — system-initiated events (like
  auto-close timers) have no actor.
  """
  use Ecto.Schema
  import Ecto.Changeset

  schema "auction_events" do
    field :event_type, :string
    field :metadata, :map, default: %{}
    field :actor_id, :integer

    belongs_to :auction, Auction.Schemas.Auction

    timestamps(updated_at: false)
  end

  @doc """
  Changeset for recording an auction event.

  Requires `auction_id` and `event_type`. The `metadata` map and
  `actor_id` are optional.
  """
  def changeset(event, attrs) do
    event
    |> cast(attrs, [:auction_id, :event_type, :metadata, :actor_id])
    |> validate_required([:auction_id, :event_type])
    |> foreign_key_constraint(:auction_id)
  end
end
