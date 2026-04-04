defmodule Auction.Schemas.Bid do
  @moduledoc """
  Phoenix-owned schema for the `auction_bids` table.

  Each bid records an amount, a currency, and a status that tracks
  whether the bid is still in the running:

  - `active`  — currently the highest (or a valid standing bid)
  - `outbid`  — surpassed by a higher bid
  - `winning` — auction is closing and this bid leads
  - `won`     — auction settled, this bid won

  The `user_id` is a plain integer referencing the Rails-owned
  `users` table. Phoenix validates the bid amount against the
  auction's `current_price_cents + min_bid_increment_cents`
  at the context layer, not in the changeset.
  """
  use Ecto.Schema
  import Ecto.Changeset

  @statuses ~w(active outbid winning won)

  schema "auction_bids" do
    field :user_id, :integer
    field :amount_cents, :integer
    field :currency, :string, default: "USD"
    field :status, :string, default: "active"

    belongs_to :auction, Auction.Schemas.Auction

    timestamps()
  end

  @doc """
  Changeset for placing a new bid.

  Requires `auction_id`, `user_id`, and `amount_cents`. Currency
  defaults to USD. Business-rule validation (minimum increment,
  auction-is-active checks) belongs in the auction context, not
  here — this changeset handles data integrity only.
  """
  def changeset(bid, attrs) do
    bid
    |> cast(attrs, [:auction_id, :user_id, :amount_cents, :currency, :status])
    |> validate_required([:auction_id, :user_id, :amount_cents])
    |> validate_inclusion(:status, @statuses)
    |> validate_number(:amount_cents, greater_than: 0)
    |> validate_length(:currency, is: 3)
    |> foreign_key_constraint(:auction_id)
  end
end
