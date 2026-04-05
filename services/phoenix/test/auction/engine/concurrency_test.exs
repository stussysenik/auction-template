defmodule Auction.Engine.ConcurrencyTest do
  @moduledoc """
  Concurrency and race condition tests for the auction engine.

  Since the GenServer serializes all calls, these tests verify that
  concurrent bid placement is handled correctly:

  - Two simultaneous bids at the same amount: first wins, second gets BID_TOO_LOW
  - 100 concurrent bids: all serialized, consistent final state
  - Concurrent claims on live_drop: exactly `inventory_count` succeed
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
      status: "active",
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

  # ── Concurrent bid tests ───────────────────────────────────────────

  describe "two simultaneous bids at same amount" do
    test "first bid wins, second gets bid_too_low" do
      auction = create_auction(%{status: "active", min_bid_increment_cents: 100})
      {:ok, _pid} = Supervisor.start_auction(auction.id)

      # Both try to bid 1100 concurrently
      tasks = [
        Task.async(fn -> Server.place_bid(auction.id, 1, 1100) end),
        Task.async(fn -> Server.place_bid(auction.id, 2, 1100) end)
      ]

      results = Enum.map(tasks, &Task.await/1)

      # One should succeed, one should fail
      successes = Enum.filter(results, &match?({:ok, _}, &1))
      failures = Enum.filter(results, &match?({:error, _}, &1))

      assert length(successes) == 1, "Expected exactly 1 success, got #{length(successes)}"
      assert length(failures) == 1, "Expected exactly 1 failure, got #{length(failures)}"

      # The failure should be bid_too_low
      [{:error, reason}] = failures
      assert {:bid_too_low, _min} = reason

      # Final state should reflect the winning bid
      {:ok, state} = Server.get_state(auction.id)
      assert state.current_price_cents == 1100
      assert state.bid_count == 1

      stop_engine(auction.id)
    end
  end

  describe "100 concurrent bids" do
    test "all serialized, consistent final state" do
      auction = create_auction(%{
        status: "active",
        min_bid_increment_cents: 1,
        current_price_cents: 1000,
        starting_price_cents: 1000
      })

      {:ok, _pid} = Supervisor.start_auction(auction.id)

      # Generate 100 bids with incrementing amounts
      # Each bid is 1 cent higher than the last (1001, 1002, ..., 1100)
      bid_amounts = Enum.to_list(1001..1100)

      # Launch all 100 bids concurrently
      results =
        bid_amounts
        |> Task.async_stream(
          fn amount ->
            user_id = amount - 1000
            Server.place_bid(auction.id, user_id, amount)
          end,
          max_concurrency: 50,
          timeout: 10_000
        )
        |> Enum.map(fn {:ok, result} -> result end)

      # Count successes and failures
      successes = Enum.count(results, &match?({:ok, _}, &1))
      failures = Enum.count(results, &match?({:error, _}, &1))

      # At least 1 bid must succeed (the first one to arrive).
      # Due to serialization, the exact number depends on ordering.
      assert successes >= 1, "Expected at least 1 successful bid"

      # The total should add up
      assert successes + failures == 100

      # Final state should be consistent
      {:ok, state} = Server.get_state(auction.id)

      # The final price should be one of the bid amounts
      assert state.current_price_cents >= 1001
      assert state.current_price_cents <= 1100

      # Bid count should match successes
      assert state.bid_count == successes

      # The highest bidder should correspond to the final price
      assert state.highest_bidder_id == state.current_price_cents - 1000

      stop_engine(auction.id)
    end
  end

  describe "concurrent live_drop claims" do
    test "exactly inventory_count claims succeed" do
      inventory = 5

      auction = create_auction(%{
        status: "active",
        mode: "live_drop",
        inventory_count: inventory
      })

      {:ok, _pid} = Supervisor.start_auction(auction.id)

      # Launch 20 concurrent claims (more than inventory)
      results =
        1..20
        |> Task.async_stream(
          fn user_id -> Server.claim(auction.id, user_id) end,
          max_concurrency: 20,
          timeout: 10_000
        )
        |> Enum.map(fn {:ok, result} -> result end)

      successes = Enum.filter(results, &match?({:ok, _}, &1))
      failures = Enum.filter(results, &match?({:error, _}, &1))

      # Exactly `inventory` claims should succeed
      assert length(successes) == inventory,
             "Expected exactly #{inventory} successes, got #{length(successes)}"

      # The remaining should fail with :no_inventory or :auction_not_active
      # (once inventory depletes, the auction transitions to closing)
      assert length(failures) == 15

      # Verify the remaining inventory in each success response
      remaining_values =
        successes
        |> Enum.map(fn {:ok, %{remaining: r}} -> r end)
        |> Enum.sort()

      # Should be 0, 1, 2, 3, 4 in some order
      assert remaining_values == Enum.to_list(0..(inventory - 1))

      # Final state should show depleted inventory and closing status
      {:ok, state} = Server.get_state(auction.id)
      assert state.inventory_count == 0
      assert state.status == "closing"

      stop_engine(auction.id)
    end

    test "single-item live_drop: only 1 claim succeeds" do
      auction = create_auction(%{
        status: "active",
        mode: "live_drop",
        inventory_count: 1
      })

      {:ok, _pid} = Supervisor.start_auction(auction.id)

      results =
        1..10
        |> Task.async_stream(
          fn user_id -> Server.claim(auction.id, user_id) end,
          max_concurrency: 10,
          timeout: 10_000
        )
        |> Enum.map(fn {:ok, result} -> result end)

      successes = Enum.filter(results, &match?({:ok, _}, &1))

      assert length(successes) == 1,
             "Expected exactly 1 success for single-item drop, got #{length(successes)}"

      [{:ok, %{remaining: remaining}}] = successes
      assert remaining == 0

      stop_engine(auction.id)
    end
  end
end
