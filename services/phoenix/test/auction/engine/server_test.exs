defmodule Auction.Engine.ServerTest do
  @moduledoc """
  Integration tests for the auction engine GenServer.

  These tests exercise the full lifecycle: starting from a DB record,
  placing bids, validating constraints, claiming inventory, purchasing,
  closing, and timer-driven transitions.
  """
  use Auction.DataCase

  alias Auction.Engine.{Server, Supervisor}
  alias Auction.Schemas

  # ── Helpers ─────────────────────────────────────────────────────────

  defp create_auction(attrs \\ %{}) do
    # Create minimal artist and artwork records.
    # These schemas have autogenerate: false, so we provide explicit IDs.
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
      status: "draft",
      starting_price_cents: 1000,
      current_price_cents: 1000,
      currency: "USD",
      min_bid_increment_cents: 100,
      duration_minutes: 60,
      anti_snipe_seconds: 30,
      anti_snipe_extension_seconds: 120,
      inventory_count: 1
    }

    auction_attrs = Map.merge(defaults, attrs)

    %Schemas.Auction{}
    |> Schemas.Auction.changeset(auction_attrs)
    |> Repo.insert!()
  end

  defp start_engine(auction_id) do
    {:ok, _pid} = Supervisor.start_auction(auction_id)
    :ok
  end

  defp stop_engine(auction_id) do
    Supervisor.stop_auction(auction_id)
  end

  # ── GenServer lifecycle tests ───────────────────────────────────────

  describe "start_link/1 and init/1" do
    test "starts successfully for an existing auction" do
      auction = create_auction()
      assert {:ok, pid} = Supervisor.start_auction(auction.id)
      assert Process.alive?(pid)
      stop_engine(auction.id)
    end

    test "rehydrates state from DB" do
      auction = create_auction(%{status: "active", mode: "open_bidding"})
      start_engine(auction.id)

      {:ok, state} = Server.get_state(auction.id)
      assert state.status == "active"
      assert state.auction_id == auction.id

      stop_engine(auction.id)
    end

    test "fails for a nonexistent auction" do
      result = Supervisor.start_auction(999_999)
      # The GenServer init returns {:stop, ...} which causes start_child to fail
      assert {:error, _} = result
    end
  end

  # ── Bid placement tests (4.3, 4.8) ─────────────────────────────────

  describe "place_bid/3" do
    test "accepts a valid bid on an active timed auction" do
      auction = create_auction(%{status: "active"})
      start_engine(auction.id)

      assert {:ok, %{amount_cents: 1100}} =
               Server.place_bid(auction.id, 42, 1100)

      {:ok, state} = Server.get_state(auction.id)
      assert state.current_price_cents == 1100
      assert state.highest_bidder_id == 42
      assert state.bid_count == 1

      stop_engine(auction.id)
    end

    test "rejects a bid below minimum increment" do
      auction = create_auction(%{status: "active", min_bid_increment_cents: 100})
      start_engine(auction.id)

      assert {:error, {:bid_too_low, 1100}} =
               Server.place_bid(auction.id, 42, 1050)

      stop_engine(auction.id)
    end

    test "rejects a bid when auction is not active" do
      auction = create_auction(%{status: "draft"})
      start_engine(auction.id)

      assert {:error, :auction_not_active} =
               Server.place_bid(auction.id, 42, 1100)

      stop_engine(auction.id)
    end

    test "rejects a bid on a live_drop auction" do
      auction = create_auction(%{status: "active", mode: "live_drop"})
      start_engine(auction.id)

      assert {:error, {:wrong_mode, "live_drop"}} =
               Server.place_bid(auction.id, 42, 1100)

      stop_engine(auction.id)
    end

    test "successive bids update current price" do
      auction = create_auction(%{status: "active"})
      start_engine(auction.id)

      {:ok, _} = Server.place_bid(auction.id, 1, 1100)
      {:ok, _} = Server.place_bid(auction.id, 2, 1300)
      {:ok, _} = Server.place_bid(auction.id, 3, 1500)

      {:ok, state} = Server.get_state(auction.id)
      assert state.current_price_cents == 1500
      assert state.highest_bidder_id == 3
      assert state.bid_count == 3

      stop_engine(auction.id)
    end

    test "persists bid to database" do
      auction = create_auction(%{status: "active"})
      start_engine(auction.id)

      {:ok, _} = Server.place_bid(auction.id, 42, 1100)

      bids = Repo.all(from b in Schemas.Bid, where: b.auction_id == ^auction.id)
      assert length(bids) == 1
      assert hd(bids).amount_cents == 1100
      assert hd(bids).user_id == 42

      stop_engine(auction.id)
    end
  end

  # ── Open bidding tests (4.5) ────────────────────────────────────────

  describe "open bidding — close/1" do
    test "artist can close an active open_bidding auction" do
      auction = create_auction(%{status: "active", mode: "open_bidding"})
      start_engine(auction.id)

      assert :ok = Server.close(auction.id)

      {:ok, state} = Server.get_state(auction.id)
      assert state.status == "closing"

      stop_engine(auction.id)
    end

    test "cannot close a draft auction" do
      auction = create_auction(%{status: "draft", mode: "open_bidding"})
      start_engine(auction.id)

      assert {:error, :invalid_transition} = Server.close(auction.id)

      stop_engine(auction.id)
    end
  end

  # ── Live drop tests (4.4) ──────────────────────────────────────────

  describe "live drop — claim/2" do
    test "claims decrement inventory" do
      auction = create_auction(%{status: "active", mode: "live_drop", inventory_count: 3})
      start_engine(auction.id)

      assert {:ok, %{remaining: 2}} = Server.claim(auction.id, 1)
      assert {:ok, %{remaining: 1}} = Server.claim(auction.id, 2)
      assert {:ok, %{remaining: 0}} = Server.claim(auction.id, 3)

      # Auction should now be closing (inventory depleted)
      {:ok, state} = Server.get_state(auction.id)
      assert state.status == "closing"

      stop_engine(auction.id)
    end

    test "claim fails when no inventory" do
      auction = create_auction(%{status: "active", mode: "live_drop", inventory_count: 0})
      start_engine(auction.id)

      assert {:error, :no_inventory} = Server.claim(auction.id, 1)

      stop_engine(auction.id)
    end

    test "claim fails on non-live_drop auction" do
      auction = create_auction(%{status: "active", mode: "timed"})
      start_engine(auction.id)

      assert {:error, :not_live_drop} = Server.claim(auction.id, 1)

      stop_engine(auction.id)
    end

    test "claim fails when auction is not active" do
      auction = create_auction(%{status: "draft", mode: "live_drop", inventory_count: 5})
      start_engine(auction.id)

      assert {:error, :auction_not_active} = Server.claim(auction.id, 1)

      stop_engine(auction.id)
    end
  end

  # ── Fixed price tests (4.6) ────────────────────────────────────────

  describe "fixed price — purchase/2" do
    test "purchase succeeds and settles immediately" do
      auction = create_auction(%{status: "active", mode: "fixed_price"})
      start_engine(auction.id)

      assert {:ok, %{amount_cents: 1000}} = Server.purchase(auction.id, 42)

      {:ok, state} = Server.get_state(auction.id)
      assert state.status == "settled"

      stop_engine(auction.id)
    end

    test "purchase fails on non-fixed_price auction" do
      auction = create_auction(%{status: "active", mode: "timed"})
      start_engine(auction.id)

      assert {:error, :not_fixed_price} = Server.purchase(auction.id, 42)

      stop_engine(auction.id)
    end

    test "purchase fails when auction is not active" do
      auction = create_auction(%{status: "draft", mode: "fixed_price"})
      start_engine(auction.id)

      assert {:error, :auction_not_active} = Server.purchase(auction.id, 42)

      stop_engine(auction.id)
    end
  end

  # ── Status transition tests ─────────────────────────────────────────

  describe "transition/2" do
    test "draft -> active transition works" do
      auction = create_auction(%{status: "draft"})
      start_engine(auction.id)

      assert {:ok, state} = Server.transition(auction.id, "active")
      assert state.status == "active"

      stop_engine(auction.id)
    end

    test "invalid transition returns error" do
      auction = create_auction(%{status: "draft"})
      start_engine(auction.id)

      assert {:error, :invalid_transition} = Server.transition(auction.id, "closed")

      stop_engine(auction.id)
    end
  end

  # ── Timed auction timer tests (4.3) ─────────────────────────────────

  describe "timed auction timer" do
    test "timer fires and transitions to closing" do
      # Create a timed auction that ends very soon
      now = DateTime.utc_now()
      ends_at = DateTime.add(now, 1, :second)

      auction = create_auction(%{
        status: "active",
        mode: "timed",
        ends_at: ends_at,
        duration_minutes: 1
      })

      start_engine(auction.id)

      # Wait for the timer to fire (ends_at is ~1s from now)
      Process.sleep(1_500)

      {:ok, state} = Server.get_state(auction.id)
      assert state.status == "closing"

      stop_engine(auction.id)
    end
  end

  # ── DB persistence tests (4.11) ─────────────────────────────────────

  describe "persistence" do
    test "bid placement updates auction in DB" do
      auction = create_auction(%{status: "active"})
      start_engine(auction.id)

      {:ok, _} = Server.place_bid(auction.id, 42, 1100)

      # Check the DB was updated
      db_auction = Repo.get!(Schemas.Auction, auction.id)
      assert db_auction.current_price_cents == 1100
      assert db_auction.status == "active"

      stop_engine(auction.id)
    end

    test "status transition persists to DB" do
      auction = create_auction(%{status: "active", mode: "open_bidding"})
      start_engine(auction.id)

      :ok = Server.close(auction.id)

      db_auction = Repo.get!(Schemas.Auction, auction.id)
      assert db_auction.status == "closing"

      stop_engine(auction.id)
    end
  end
end
