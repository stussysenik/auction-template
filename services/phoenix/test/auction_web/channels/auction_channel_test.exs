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
    test "closing an active auction transitions to closing when connected as admin" do
      auction = create_auction(%{mode: "open_bidding"})

      # Use an HMAC session cookie with admin role for close authorization
      secret = Application.fetch_env!(:auction, :auth_secret)
      exp = System.system_time(:second) + 3600
      payload = Jason.encode!(%{user_id: 42, role: "admin", exp: exp})
      encoded_data = Base.encode64(payload)
      digest = :crypto.mac(:hmac, :sha256, secret, encoded_data) |> Base.encode64()
      cookie = "#{encoded_data}--#{digest}"

      {:ok, socket} = connect(AuctionWeb.UserSocket, %{"session" => cookie})
      {:ok, _reply, socket} = subscribe_and_join(socket, "auction:#{auction.id}", %{})

      ref = push(socket, "close", %{})
      assert_reply ref, :ok

      stop_engine(auction.id)
    end
  end

  # ── Channel join state sync tests (12.3) ────────────────────────────

  describe "join state sync" do
    test "join reply contains recent_bids array" do
      auction = create_auction()
      {_socket, reply} = connect_and_join(auction.id)

      # The reply must include a recent_bids key
      assert Map.has_key?(reply, :recent_bids)
      assert is_list(reply.recent_bids)

      stop_engine(auction.id)
    end

    test "join reply recent_bids is empty for a fresh auction" do
      auction = create_auction()
      {_socket, reply} = connect_and_join(auction.id)

      assert reply.recent_bids == []

      stop_engine(auction.id)
    end

    test "join reply includes recent bids after bids have been placed" do
      auction = create_auction()

      # First connection places some bids
      {socket1, _reply} = connect_and_join(auction.id, 10)

      # Place a few bids
      ref1 = push(socket1, "new_bid", %{"amount" => 1100})
      assert_reply ref1, :ok, _

      ref2 = push(socket1, "new_bid", %{"amount" => 1200})
      assert_reply ref2, :ok, _

      ref3 = push(socket1, "new_bid", %{"amount" => 1300})
      assert_reply ref3, :ok, _

      # Second user joins — should see the bids in the reply
      {_socket2, reply} = connect_and_join(auction.id, 20)

      assert is_list(reply.recent_bids)
      assert length(reply.recent_bids) == 3

      # Verify bid structure
      first_bid = hd(reply.recent_bids)
      assert Map.has_key?(first_bid, :amount_cents) or Map.has_key?(first_bid, "amount_cents")

      stop_engine(auction.id)
    end

    test "join reply state contains essential fields" do
      auction = create_auction()
      {_socket, reply} = connect_and_join(auction.id)

      state = reply.state
      assert Map.has_key?(state, :auction_id)
      assert Map.has_key?(state, :status)
      assert Map.has_key?(state, :current_price_cents)
      assert Map.has_key?(state, :mode)
      assert Map.has_key?(state, :bid_count)

      assert state.auction_id == auction.id
      assert state.status == "active"
      assert state.current_price_cents == 1000
      assert state.bid_count == 0

      stop_engine(auction.id)
    end
  end
end
