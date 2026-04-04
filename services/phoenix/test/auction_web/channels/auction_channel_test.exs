defmodule AuctionWeb.AuctionChannelTest do
  @moduledoc """
  Tests for the auction WebSocket channel.

  Verifies join behavior, bid pushing, claim/purchase actions,
  and error responses for invalid operations.
  """
  use AuctionWeb.ChannelCase

  alias Auction.Repo
  alias Auction.Schemas
  alias Auction.Engine.Supervisor, as: EngineSupervisor

  # ── Helpers ─────────────────────────────────────────────────────────

  defp create_auction(attrs \\ %{}) do
    unique = System.unique_integer([:positive])

    now = NaiveDateTime.utc_now() |> NaiveDateTime.truncate(:second)

    artist = Repo.insert!(%Schemas.Artist{
      id: unique,
      name: "Test Artist",
      nationality: "US",
      created_at: now,
      updated_at: now
    })

    artwork = Repo.insert!(%Schemas.Artwork{
      id: unique,
      artist_id: artist.id,
      title: "Test Artwork",
      medium: "oil",
      year: 2024,
      starting_price_cents: 1000,
      status: "listed",
      created_at: now,
      updated_at: now
    })

    defaults = %{
      artwork_id: artwork.id,
      artist_id: artist.id,
      mode: "timed",
      status: "active",
      starting_price_cents: 1000,
      current_price_cents: 1000,
      currency: "USD",
      min_bid_increment_cents: 100,
      duration_minutes: 60,
      anti_snipe_seconds: 30,
      anti_snipe_extension_seconds: 120,
      inventory_count: 5
    }

    auction_attrs = Map.merge(defaults, attrs)

    %Schemas.Auction{}
    |> Schemas.Auction.changeset(auction_attrs)
    |> Repo.insert!()
  end

  defp connect_and_join(auction_id, user_id \\ 42) do
    token = Phoenix.Token.sign(AuctionWeb.Endpoint, "user socket", user_id)

    {:ok, socket} = connect(AuctionWeb.UserSocket, %{"token" => token})
    {:ok, reply, socket} = subscribe_and_join(socket, "auction:#{auction_id}", %{})

    {socket, reply}
  end

  defp stop_engine(auction_id) do
    EngineSupervisor.stop_auction(auction_id)
  end

  # ── Join tests ──────────────────────────────────────────────────────

  describe "join" do
    test "successfully joins an existing auction and receives state" do
      auction = create_auction()
      {_socket, reply} = connect_and_join(auction.id)

      assert %{state: state} = reply
      assert state.auction_id == auction.id
      assert state.status == "active"

      stop_engine(auction.id)
    end

    test "rejects join for nonexistent auction" do
      token = Phoenix.Token.sign(AuctionWeb.Endpoint, "user socket", 42)
      {:ok, socket} = connect(AuctionWeb.UserSocket, %{"token" => token})

      assert {:error, _reason} = subscribe_and_join(socket, "auction:999999", %{})
    end
  end

  # ── Bid tests ───────────────────────────────────────────────────────

  describe "new_bid" do
    test "placing a valid bid returns ok" do
      auction = create_auction()
      {socket, _reply} = connect_and_join(auction.id)

      ref = push(socket, "new_bid", %{"amount" => 1100})
      assert_reply ref, :ok, %{bid: %{amount_cents: 1100}}

      stop_engine(auction.id)
    end

    test "placing a bid too low returns error" do
      auction = create_auction()
      {socket, _reply} = connect_and_join(auction.id)

      ref = push(socket, "new_bid", %{"amount" => 1050})
      assert_reply ref, :error, %{reason: _}

      stop_engine(auction.id)
    end
  end

  # ── Claim tests ─────────────────────────────────────────────────────

  describe "claim" do
    test "claiming in a live_drop auction succeeds" do
      auction = create_auction(%{mode: "live_drop", inventory_count: 3})
      {socket, _reply} = connect_and_join(auction.id)

      ref = push(socket, "claim", %{})
      assert_reply ref, :ok, %{remaining: 2}

      stop_engine(auction.id)
    end

    test "claiming in a timed auction fails" do
      auction = create_auction(%{mode: "timed"})
      {socket, _reply} = connect_and_join(auction.id)

      ref = push(socket, "claim", %{})
      assert_reply ref, :error, %{reason: _}

      stop_engine(auction.id)
    end
  end

  # ── Purchase tests ──────────────────────────────────────────────────

  describe "purchase" do
    test "purchasing in a fixed_price auction succeeds" do
      auction = create_auction(%{mode: "fixed_price"})
      {socket, _reply} = connect_and_join(auction.id)

      ref = push(socket, "purchase", %{})
      assert_reply ref, :ok, %{amount_cents: 1000}

      stop_engine(auction.id)
    end

    test "purchasing in a timed auction fails" do
      auction = create_auction(%{mode: "timed"})
      {socket, _reply} = connect_and_join(auction.id)

      ref = push(socket, "purchase", %{})
      assert_reply ref, :error, %{reason: _}

      stop_engine(auction.id)
    end
  end

  # ── Close tests ─────────────────────────────────────────────────────

  describe "close" do
    test "closing an active auction transitions to closing" do
      auction = create_auction(%{mode: "open_bidding"})
      {socket, _reply} = connect_and_join(auction.id)

      ref = push(socket, "close", %{})
      assert_reply ref, :ok

      stop_engine(auction.id)
    end
  end
end
