defmodule Auction.Schemas.User do
  @moduledoc """
  Read-only Ecto schema for the Rails-owned `users` table.

  Phoenix reads user data for bid attribution, watcher lists, and
  real-time presence. All writes to the users table happen through
  the Rails monolith. The optional `belongs_to :artist` association
  links collectors/artists to their artist profile when one exists.
  """
  use Ecto.Schema

  @primary_key {:id, :id, autogenerate: false}

  schema "users" do
    field :email, :string
    field :role, :string

    belongs_to :artist, Auction.Schemas.Artist

    timestamps(inserted_at: :created_at)
  end
end
