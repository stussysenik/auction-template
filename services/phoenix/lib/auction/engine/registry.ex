defmodule Auction.Engine.Registry do
  @moduledoc """
  Process registry for auction GenServers.

  Each running auction process is registered under its `auction_id`,
  enabling discovery via `{:via, Registry, {Auction.Engine.Registry, auction_id}}`.

  Started as part of the supervision tree in `Auction.Application`.
  """

  @doc """
  Child spec for the supervision tree.

  Uses `Registry.start_link/1` with `:unique` keys so that
  each auction_id maps to exactly one GenServer.
  """
  def child_spec(_opts) do
    Registry.child_spec(keys: :unique, name: __MODULE__)
  end
end
