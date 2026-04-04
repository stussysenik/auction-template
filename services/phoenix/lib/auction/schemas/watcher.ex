defmodule Auction.Schemas.Watcher do
  @moduledoc """
  Phoenix-owned schema for the `auction_watchers` table.

  Tracks which users are watching an auction for real-time
  notifications (new bids, status changes, anti-snipe extensions).
  The unique index on `[:auction_id, :user_id]` prevents duplicate
  watches at the database level. Like events, watchers have no
  `updated_at` — once created, they are either present or deleted.
  """
  use Ecto.Schema
  import Ecto.Changeset

  schema "auction_watchers" do
    field :user_id, :integer

    belongs_to :auction, Auction.Schemas.Auction

    timestamps(updated_at: false)
  end

  @doc """
  Changeset for adding a watcher to an auction.

  Requires `auction_id` and `user_id`. The unique constraint
  at the DB level will reject duplicate watches.
  """
  def changeset(watcher, attrs) do
    watcher
    |> cast(attrs, [:auction_id, :user_id])
    |> validate_required([:auction_id, :user_id])
    |> foreign_key_constraint(:auction_id)
    |> unique_constraint([:auction_id, :user_id])
  end
end
