defmodule AuctionWeb.AuctionChannelRateLimitTest do
  @moduledoc """
  Tests for rate limiting and live-drop queue behaviour in AuctionChannel.

  Covers:
  - Rate-limited claim returns the standard "Too many requests" error
  - queue:join on a non-drop auction returns an error
  - queue:join on a scheduled live_drop returns the user's queue position
  """
  use AuctionWeb.ChannelCase

  alias Auction.Repo
  alias Auction.Schemas
  alias Auction.Engine.Supervisor

  # ── Helpers ──────────────────────────────────────────────────────────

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
    Supervisor.stop_auction(auction_id)
  end

  # ── Rate limiting — claim ────────────────────────────────────────────

  describe "rate-limited claim" do
    test "second claim within 1 second returns 'Too many requests' error" do
      auction = create_auction(%{mode: "live_drop", inventory_count: 10})

      user_id = System.unique_integer([:positive])
      {socket, _reply} = connect_and_join(auction.id, user_id)

      # First claim should succeed
      ref1 = push(socket, "claim", %{})
      assert_reply ref1, :ok, _

      # Immediate second claim — the rate limiter recorded the action,
      # so this one must be rejected with the standard error message.
      ref2 = push(socket, "claim", %{})
      assert_reply ref2, :error, %{reason: reason}
      assert reason == "Too many requests. Please wait."

      stop_engine(auction.id)
    end

    test "rate limit is per user — a different user can still claim" do
      auction = create_auction(%{mode: "live_drop", inventory_count: 10})

      user_a = System.unique_integer([:positive])
      user_b = System.unique_integer([:positive])

      {socket_a, _} = connect_and_join(auction.id, user_a)
      {socket_b, _} = connect_and_join(auction.id, user_b)

      # User A claims — succeeds and triggers rate limit for A
      ref_a1 = push(socket_a, "claim", %{})
      assert_reply ref_a1, :ok, _

      # User A is now rate limited
      ref_a2 = push(socket_a, "claim", %{})
      assert_reply ref_a2, :error, %{reason: "Too many requests. Please wait."}

      # User B is unaffected
      ref_b = push(socket_b, "claim", %{})
      assert_reply ref_b, :ok, _

      stop_engine(auction.id)
    end
  end

  # ── queue:join — mode guard ──────────────────────────────────────────

  describe "queue:join on non-drop auction" do
    test "returns error for a timed auction" do
      auction = create_auction(%{mode: "timed", status: "active"})
      {socket, _reply} = connect_and_join(auction.id)

      ref = push(socket, "queue:join", %{})
      assert_reply ref, :error, %{reason: reason}
      assert reason =~ "Queue is only available for live drop auctions"

      stop_engine(auction.id)
    end

    test "returns error for an open_bidding auction" do
      auction = create_auction(%{mode: "open_bidding", status: "active"})
      {socket, _reply} = connect_and_join(auction.id)

      ref = push(socket, "queue:join", %{})
      assert_reply ref, :error, %{reason: reason}
      assert reason =~ "Queue is only available for live drop auctions"

      stop_engine(auction.id)
    end

    test "returns error for a fixed_price auction" do
      auction = create_auction(%{mode: "fixed_price", status: "active"})
      {socket, _reply} = connect_and_join(auction.id)

      ref = push(socket, "queue:join", %{})
      assert_reply ref, :error, %{reason: reason}
      assert reason =~ "Queue is only available for live drop auctions"

      stop_engine(auction.id)
    end

    test "returns error for an active live_drop (drop already live)" do
      auction = create_auction(%{mode: "live_drop", status: "active"})
      {socket, _reply} = connect_and_join(auction.id)

      ref = push(socket, "queue:join", %{})
      assert_reply ref, :error, %{reason: reason}
      assert reason =~ "already live"

      stop_engine(auction.id)
    end
  end

  # ── queue:join — scheduled live_drop ────────────────────────────────

  describe "queue:join on scheduled live_drop" do
    test "returns queue position for the joining user" do
      auction = create_auction(%{mode: "live_drop", status: "scheduled", inventory_count: 5})
      user_id = System.unique_integer([:positive])
      {socket, _reply} = connect_and_join(auction.id, user_id)

      ref = push(socket, "queue:join", %{})
      assert_reply ref, :ok, %{position: position, queue_size: queue_size}

      assert is_integer(position) and position >= 1
      assert is_integer(queue_size) and queue_size >= 1

      stop_engine(auction.id)
    end

    test "first user gets position 1" do
      auction = create_auction(%{mode: "live_drop", status: "scheduled", inventory_count: 5})
      user_id = System.unique_integer([:positive])
      {socket, _reply} = connect_and_join(auction.id, user_id)

      ref = push(socket, "queue:join", %{})
      assert_reply ref, :ok, %{position: 1}

      stop_engine(auction.id)
    end

    test "second user gets position 2" do
      auction = create_auction(%{mode: "live_drop", status: "scheduled", inventory_count: 5})

      user_a = System.unique_integer([:positive])
      user_b = System.unique_integer([:positive])

      {socket_a, _} = connect_and_join(auction.id, user_a)
      {socket_b, _} = connect_and_join(auction.id, user_b)

      ref_a = push(socket_a, "queue:join", %{})
      assert_reply ref_a, :ok, %{position: 1}

      ref_b = push(socket_b, "queue:join", %{})
      assert_reply ref_b, :ok, %{position: 2}

      stop_engine(auction.id)
    end

    test "joining twice is idempotent — same position returned" do
      auction = create_auction(%{mode: "live_drop", status: "scheduled", inventory_count: 5})
      user_id = System.unique_integer([:positive])
      {socket, _reply} = connect_and_join(auction.id, user_id)

      ref1 = push(socket, "queue:join", %{})
      assert_reply ref1, :ok, %{position: pos1}

      ref2 = push(socket, "queue:join", %{})
      assert_reply ref2, :ok, %{position: pos2}

      assert pos1 == pos2

      stop_engine(auction.id)
    end

    test "join reply includes current queue_size" do
      auction = create_auction(%{mode: "live_drop", status: "scheduled", inventory_count: 5})

      u1 = System.unique_integer([:positive])
      u2 = System.unique_integer([:positive])

      {s1, _} = connect_and_join(auction.id, u1)
      {s2, _} = connect_and_join(auction.id, u2)

      ref1 = push(s1, "queue:join", %{})
      assert_reply ref1, :ok, %{queue_size: 1}

      ref2 = push(s2, "queue:join", %{})
      assert_reply ref2, :ok, %{queue_size: 2}

      stop_engine(auction.id)
    end
  end
end
