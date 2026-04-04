defmodule Auction.Schemas.Artwork do
  @moduledoc """
  Read-only Ecto schema for the Rails-owned `artworks` table.

  Artwork records are created and managed in Rails. Phoenix reads
  them to populate auction detail views and to validate that an
  artwork exists before creating an auction. Fields like
  `starting_price_cents` and `auction_mode` are the artist's
  *preferred* defaults — the actual auction may override them.
  """
  use Ecto.Schema

  @primary_key {:id, :id, autogenerate: false}

  schema "artworks" do
    field :title, :string
    field :description, :string
    field :medium, :string
    field :year, :integer
    field :dimensions, :string
    field :starting_price_cents, :integer
    field :currency, :string
    field :status, :string
    field :auction_mode, :string

    belongs_to :artist, Auction.Schemas.Artist

    timestamps(inserted_at: :created_at)
  end
end
