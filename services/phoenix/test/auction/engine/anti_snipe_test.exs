defmodule Auction.Engine.AntiSnipeTest do
  @moduledoc """
  Tests for the anti-snipe extension logic in the auction engine.

  The anti-snipe mechanism extends the auction deadline when a bid
  arrives within the snipe window (default: 30 seconds before ends_at).
  Each extension adds `anti_snipe_extension_seconds` (default: 120s)
  to the current ends_at.

  ## Edge cases tested:
  - Bid at exactly T-30s (boundary) triggers extension
  - Bid at T-31s (outside window) does not extend
  - Multiple rapid bids in snipe window each extend further
  - Bid outside snipe window leaves ends_at unchanged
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

  defp start_engine(auction_id) do
    {:ok, _pid} = Supervisor.start_auction(auction_id)
    :ok
  end

  defp stop_engine(auction_id) do
    Supervisor.stop_auction(auction_id)
  end

  # ── Anti-snipe extension tests ─────────────────────────────────────

  describe "anti-snipe: bid within snipe window" do
    test "bid at T-30s triggers extension" do
      # Create auction ending 30 seconds from now (right at the boundary)
      now = DateTime.utc_now() |> DateTime.truncate(:second)
      ends_at = DateTime.add(now, 30, :second)

      auction = create_auction(%{
        ends_at: ends_at,
        anti_snipe_seconds: 30,
        anti_snipe_extension_seconds: 120
      })

      start_engine(auction.id)

      {:ok, state_before} = Server.get_state(auction.id)
      original_ends_at = state_before.ends_at

      # Place a bid — should trigger anti-snipe since we're within 30s of end
      {:ok, _} = Server.place_bid(auction.id, 42, 1100)

      {:ok, state_after} = Server.get_state(auction.id)

      # The ends_at should have been extended
      # Parse the ISO8601 string back to DateTime for comparison
      {:ok, new_ends_at, _} = DateTime.from_iso8601(state_after.ends_at)
      {:ok, orig_ends_at, _} = DateTime.from_iso8601(original_ends_at)

      # Extension should be approximately 120 seconds beyond the original ends_at
      diff = DateTime.diff(new_ends_at, orig_ends_at, :second)
      assert diff >= 118 and diff <= 122, "Expected ~120s extension, got #{diff}s"

      stop_engine(auction.id)
    end

    test "bid at T-31s does NOT trigger extension" do
      # Create auction ending 31 seconds from now (just outside the window)
      now = DateTime.utc_now() |> DateTime.truncate(:second)
      ends_at = DateTime.add(now, 31, :second)

      auction = create_auction(%{
        ends_at: ends_at,
        anti_snipe_seconds: 30,
        anti_snipe_extension_seconds: 120
      })

      start_engine(auction.id)

      {:ok, state_before} = Server.get_state(auction.id)
      original_ends_at = state_before.ends_at

      # Place a bid — should NOT trigger anti-snipe
      {:ok, _} = Server.place_bid(auction.id, 42, 1100)

      {:ok, state_after} = Server.get_state(auction.id)

      # ends_at should remain unchanged
      assert state_after.ends_at == original_ends_at

      stop_engine(auction.id)
    end

    test "bid well outside snipe window does not extend" do
      # Create auction ending 5 minutes from now
      now = DateTime.utc_now() |> DateTime.truncate(:second)
      ends_at = DateTime.add(now, 300, :second)

      auction = create_auction(%{
        ends_at: ends_at,
        anti_snipe_seconds: 30,
        anti_snipe_extension_seconds: 120
      })

      start_engine(auction.id)

      {:ok, state_before} = Server.get_state(auction.id)
      original_ends_at = state_before.ends_at

      {:ok, _} = Server.place_bid(auction.id, 42, 1100)

      {:ok, state_after} = Server.get_state(auction.id)
      assert state_after.ends_at == original_ends_at

      stop_engine(auction.id)
    end
  end

  describe "anti-snipe: multiple rapid bids" do
    test "each bid in snipe window extends further" do
      # Create auction ending 20 seconds from now (well within snipe window)
      now = DateTime.utc_now() |> DateTime.truncate(:second)
      ends_at = DateTime.add(now, 20, :second)

      auction = create_auction(%{
        ends_at: ends_at,
        anti_snipe_seconds: 30,
        anti_snipe_extension_seconds: 120
      })

      start_engine(auction.id)

      {:ok, state0} = Server.get_state(auction.id)
      {:ok, original_ends_at, _} = DateTime.from_iso8601(state0.ends_at)

      # First bid — triggers extension
      {:ok, _} = Server.place_bid(auction.id, 1, 1100)
      {:ok, state1} = Server.get_state(auction.id)
      {:ok, ends_at_1, _} = DateTime.from_iso8601(state1.ends_at)

      # First extension: ~120s beyond original
      diff1 = DateTime.diff(ends_at_1, original_ends_at, :second)
      assert diff1 >= 118 and diff1 <= 122

      # Second bid — still within snipe window of the NEW ends_at?
      # After first extension, ends_at_1 is ~140s from now (original 20s + 120s).
      # We're bidding immediately, so we're well within 30s of... wait.
      # The snipe window is relative to ends_at_1, and we're ~140s away.
      # So the second bid won't trigger another extension unless we're
      # within 30s of the new ends_at.
      #
      # For this test we need the auction to end very soon so consecutive
      # bids stay in the window. Let's use a 10s ending with 150s snipe window.
      stop_engine(auction.id)

      now2 = DateTime.utc_now() |> DateTime.truncate(:second)
      ends_at2 = DateTime.add(now2, 10, :second)

      auction2 = create_auction(%{
        ends_at: ends_at2,
        anti_snipe_seconds: 150,
        anti_snipe_extension_seconds: 30
      })

      start_engine(auction2.id)

      {:ok, s0} = Server.get_state(auction2.id)
      {:ok, orig, _} = DateTime.from_iso8601(s0.ends_at)

      # First bid — extends by 30s (now ends_at is ~40s from now)
      {:ok, _} = Server.place_bid(auction2.id, 1, 1100)
      {:ok, s1} = Server.get_state(auction2.id)
      {:ok, ea1, _} = DateTime.from_iso8601(s1.ends_at)
      d1 = DateTime.diff(ea1, orig, :second)
      assert d1 >= 28 and d1 <= 32, "First extension: expected ~30s, got #{d1}s"

      # Second bid — still within 150s snipe window, extends again
      {:ok, _} = Server.place_bid(auction2.id, 2, 1200)
      {:ok, s2} = Server.get_state(auction2.id)
      {:ok, ea2, _} = DateTime.from_iso8601(s2.ends_at)
      d2 = DateTime.diff(ea2, ea1, :second)
      assert d2 >= 28 and d2 <= 32, "Second extension: expected ~30s, got #{d2}s"

      # Third bid — still extends
      {:ok, _} = Server.place_bid(auction2.id, 3, 1300)
      {:ok, s3} = Server.get_state(auction2.id)
      {:ok, ea3, _} = DateTime.from_iso8601(s3.ends_at)
      d3 = DateTime.diff(ea3, ea2, :second)
      assert d3 >= 28 and d3 <= 32, "Third extension: expected ~30s, got #{d3}s"

      stop_engine(auction2.id)
    end
  end

  describe "anti-snipe: non-timed modes" do
    test "open_bidding mode does not trigger anti-snipe" do
      now = DateTime.utc_now() |> DateTime.truncate(:second)
      ends_at = DateTime.add(now, 10, :second)

      auction = create_auction(%{
        mode: "open_bidding",
        ends_at: ends_at,
        anti_snipe_seconds: 30,
        anti_snipe_extension_seconds: 120
      })

      start_engine(auction.id)

      {:ok, state_before} = Server.get_state(auction.id)

      {:ok, _} = Server.place_bid(auction.id, 42, 1100)

      {:ok, state_after} = Server.get_state(auction.id)

      # Open bidding doesn't have timer-based anti-snipe
      # The ends_at should remain unchanged (anti-snipe only applies to "timed" mode)
      assert state_after.ends_at == state_before.ends_at

      stop_engine(auction.id)
    end
  end
end
