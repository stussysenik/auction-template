defmodule Auction.Schemas.Artist do
  @moduledoc """
  Read-only Ecto schema for the Rails-owned `artists` table.

  Phoenix never writes to this table — it only reads artist data
  to hydrate auction responses and join queries. The `autogenerate: false`
  primary key tells Ecto that IDs come from Rails, not from Ecto's
  insert pipeline.
  """
  use Ecto.Schema

  @primary_key {:id, :id, autogenerate: false}

  schema "artists" do
    field :name, :string
    field :bio, :string
    field :nationality, :string

    timestamps(inserted_at: :created_at)
  end
end
