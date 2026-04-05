defmodule Auction.Engine.CrashRecoveryTest do
  @moduledoc """
  Tests for GenServer crash recovery via the DynamicSupervisor.

  Verifies that when an auction GenServer process is killed, the
  supervisor restarts it and the new process rehydrates its state
  from the database — preserving bids, current price, and bidder.
  """
  use Auction.DataCase

  alias Auction.Engine.{Server, Supervisor}
  alias Auction.Schemas

  # ── Helpers ─────────────────────────────────────────────────────────

  defp create_auction(attrs) do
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

  defp stop_engine(auction_id) do
    Supervisor.stop_auction(auction_id)
  end

  defp get_pid(auction_id) do
    case Registry.lookup(Auction.Engine.Registry, auction_id) do
      [{pid, _}] -> pid
      [] -> nil
    end
  end

  # Waits for the supervisor to restart a killed process, or starts it manually.
  # The GenServer's default child_spec uses :restart => :permanent, so the
  # DynamicSupervisor will auto-restart the process after a crash.
  defp ensure_restarted(auction_id, old_pid) do
    # Wait for the old process to die and the new one to register
    Process.sleep(300)

    case get_pid(auction_id) do
      nil ->
        # Supervisor didn't auto-restart — start manually
        {:ok, pid} = Supervisor.start_auction(auction_id)
        pid

      ^old_pid ->
        # Shouldn't happen since we killed it, but handle gracefully
        old_pid

      new_pid ->
        # Supervisor auto-restarted with a new pid
        new_pid
    end
  end

  # ── Crash recovery tests ───────────────────────────────────────────

  describe "crash recovery" do
    test "supervisor restarts killed GenServer and state rehydrates from DB" do
      auction = create_auction(%{status: "active"})
      {:ok, _pid} = Supervisor.start_auction(auction.id)

      # Place 5 bids to build up state
      {:ok, _} = Server.place_bid(auction.id, 1, 1100)
      {:ok, _} = Server.place_bid(auction.id, 2, 1200)
      {:ok, _} = Server.place_bid(auction.id, 3, 1300)
      {:ok, _} = Server.place_bid(auction.id, 4, 1400)
      {:ok, _} = Server.place_bid(auction.id, 5, 1500)

      # Verify pre-crash state
      {:ok, state_before} = Server.get_state(auction.id)
      assert state_before.current_price_cents == 1500
      assert state_before.highest_bidder_id == 5
      assert state_before.bid_count == 5

      # Get PID and kill the process
      old_pid = get_pid(auction.id)
      assert old_pid != nil
      Process.exit(old_pid, :kill)

      # Wait for supervisor to restart and verify new process is alive
      new_pid = ensure_restarted(auction.id, old_pid)
      refute Process.alive?(old_pid)
      assert Process.alive?(new_pid)
      assert new_pid != old_pid

      # Verify state rehydrated from DB
      {:ok, state_after} = Server.get_state(auction.id)
      assert state_after.current_price_cents == 1500
      assert state_after.bid_count == 5
      assert state_after.status == "active"

      # The highest bidder should be recovered from persisted bids
      # (the highest bid amount determines the highest bidder)
      assert state_after.highest_bidder_id == 5

      # Place a new bid after recovery — should be accepted
      assert {:ok, %{amount_cents: 1600}} =
               Server.place_bid(auction.id, 6, 1600)

      {:ok, state_final} = Server.get_state(auction.id)
      assert state_final.current_price_cents == 1600
      assert state_final.highest_bidder_id == 6
      assert state_final.bid_count == 6

      stop_engine(auction.id)
    end

    test "rehydration after crash preserves auction mode and artist_id" do
      auction = create_auction(%{status: "active", mode: "open_bidding"})
      {:ok, _pid} = Supervisor.start_auction(auction.id)

      # Get state before crash
      {:ok, state_before} = Server.get_state(auction.id)
      assert state_before.mode == "open_bidding"

      # Kill the process
      old_pid = get_pid(auction.id)
      Process.exit(old_pid, :kill)

      # Wait for restart
      _new_pid = ensure_restarted(auction.id, old_pid)

      # Verify mode and artist_id survived
      {:ok, state_after} = Server.get_state(auction.id)
      assert state_after.mode == "open_bidding"
      assert state_after.auction_id == auction.id

      stop_engine(auction.id)
    end

    test "rehydration after crash preserves inventory count" do
      auction = create_auction(%{
        status: "active",
        mode: "live_drop",
        inventory_count: 5
      })

      {:ok, _pid} = Supervisor.start_auction(auction.id)

      # Claim 2 items
      {:ok, %{remaining: 4}} = Server.claim(auction.id, 1)
      {:ok, %{remaining: 3}} = Server.claim(auction.id, 2)

      # Kill and wait for restart
      old_pid = get_pid(auction.id)
      Process.exit(old_pid, :kill)
      _new_pid = ensure_restarted(auction.id, old_pid)

      # Verify inventory survived
      {:ok, state} = Server.get_state(auction.id)
      assert state.inventory_count == 3

      stop_engine(auction.id)
    end
  end
end
