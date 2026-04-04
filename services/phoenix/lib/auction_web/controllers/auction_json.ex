defmodule AuctionWeb.AuctionJSON do
  @moduledoc """
  JSON rendering for auction REST API responses.

  Handles both collection (index) and individual (show) views,
  producing consistent JSON envelopes.
  """

  alias Auction.Schemas

  @doc "Render a list of auctions."
  def index(%{auctions: auctions}) do
    %{data: Enum.map(auctions, &auction_data/1)}
  end

  @doc "Render a single auction."
  def show(%{auction: auction}) do
    %{data: auction_data(auction)}
  end

  defp auction_data(%Schemas.Auction{} = auction) do
    %{
      id: auction.id,
      mode: auction.mode,
      status: auction.status,
      starting_price_cents: auction.starting_price_cents,
      current_price_cents: auction.current_price_cents,
      currency: auction.currency,
      min_bid_increment_cents: auction.min_bid_increment_cents,
      duration_minutes: auction.duration_minutes,
      starts_at: auction.starts_at,
      ends_at: auction.ends_at,
      inventory_count: auction.inventory_count,
      anti_snipe_seconds: auction.anti_snipe_seconds,
      anti_snipe_extension_seconds: auction.anti_snipe_extension_seconds,
      artwork_id: auction.artwork_id,
      artist_id: auction.artist_id,
      bid_count: bid_count(auction),
      inserted_at: auction.inserted_at,
      updated_at: auction.updated_at
    }
  end

  defp bid_count(%{bids: %Ecto.Association.NotLoaded{}}), do: nil
  defp bid_count(%{bids: bids}) when is_list(bids), do: length(bids)
  defp bid_count(_), do: nil
end
