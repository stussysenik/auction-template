defmodule Auction.Engine.RateLimiterTest do
  @moduledoc """
  Tests for the ETS-backed RateLimiter module.

  Verifies that the rate limiter enforces a 1-second window per
  {user_id, auction_id} pair, and that isolation between users
  and auctions is maintained correctly.
  """
  use ExUnit.Case, async: false

  alias Auction.Engine.RateLimiter

  # Ensure the ETS table is available before each test and that stale
  # entries left by previous tests don't bleed through.
  setup do
    RateLimiter.init()

    # Delete all entries so each test starts from a clean slate.
    :ets.delete_all_objects(RateLimiter)

    :ok
  end

  # ── Within-window rejection ─────────────────────────────────────────

  describe "within-window rejection" do
    test "second call within 1 second is rate limited" do
      user_id = 1
      auction_id = 100

      # First call: no prior timestamp → :ok
      assert :ok = RateLimiter.check_rate(user_id, auction_id)
      RateLimiter.record_action(user_id, auction_id)

      # Immediate second call: within window → rate limited
      assert {:error, :rate_limited} = RateLimiter.check_rate(user_id, auction_id)
    end

    test "check_rate is idempotent before record_action is called" do
      user_id = 2
      auction_id = 200

      # Two checks without recording — both should pass (nothing recorded yet)
      assert :ok = RateLimiter.check_rate(user_id, auction_id)
      assert :ok = RateLimiter.check_rate(user_id, auction_id)
    end
  end

  # ── Post-window acceptance ──────────────────────────────────────────

  describe "post-window acceptance" do
    test "call after >1 second window passes succeeds" do
      user_id = 3
      auction_id = 300

      # Record an action in the past (2 seconds ago) by writing directly
      # to the ETS table with a stale timestamp.
      past_ts = System.monotonic_time(:millisecond) - 2_000
      :ets.insert(RateLimiter, {{user_id, auction_id}, past_ts})

      # Check should succeed since we're >1s past the recorded action
      assert :ok = RateLimiter.check_rate(user_id, auction_id)
    end

    test "record then wait then call succeeds (simulated via backdated entry)" do
      user_id = 4
      auction_id = 400

      # Simulate: user acted 1500ms ago (past the 1000ms window)
      stale_ts = System.monotonic_time(:millisecond) - 1_500
      :ets.insert(RateLimiter, {{user_id, auction_id}, stale_ts})

      assert :ok = RateLimiter.check_rate(user_id, auction_id)
    end

    test "entry just inside window is still blocked" do
      user_id = 5
      auction_id = 500

      # Simulate: user acted 500ms ago (within the 1000ms window)
      recent_ts = System.monotonic_time(:millisecond) - 500
      :ets.insert(RateLimiter, {{user_id, auction_id}, recent_ts})

      assert {:error, :rate_limited} = RateLimiter.check_rate(user_id, auction_id)
    end
  end

  # ── User isolation ──────────────────────────────────────────────────

  describe "different users don't interfere" do
    test "rate limiting user A does not affect user B" do
      auction_id = 600

      user_a = 10
      user_b = 11

      # Rate-limit user A
      assert :ok = RateLimiter.check_rate(user_a, auction_id)
      RateLimiter.record_action(user_a, auction_id)
      assert {:error, :rate_limited} = RateLimiter.check_rate(user_a, auction_id)

      # User B must still be able to act
      assert :ok = RateLimiter.check_rate(user_b, auction_id)
    end

    test "multiple users each get their own independent window" do
      auction_id = 700

      users = [20, 21, 22, 23]

      Enum.each(users, fn uid ->
        assert :ok = RateLimiter.check_rate(uid, auction_id),
               "Expected :ok for user #{uid} before any action"
        RateLimiter.record_action(uid, auction_id)
        assert {:error, :rate_limited} = RateLimiter.check_rate(uid, auction_id),
               "Expected :rate_limited for user #{uid} after recording action"
      end)
    end
  end

  # ── Auction isolation ───────────────────────────────────────────────

  describe "different auctions don't interfere" do
    test "same user rate limited in auction A is not limited in auction B" do
      user_id = 30
      auction_a = 800
      auction_b = 801

      # Rate-limit user in auction A
      assert :ok = RateLimiter.check_rate(user_id, auction_a)
      RateLimiter.record_action(user_id, auction_a)
      assert {:error, :rate_limited} = RateLimiter.check_rate(user_id, auction_a)

      # Same user in a different auction should be unaffected
      assert :ok = RateLimiter.check_rate(user_id, auction_b)
    end

    test "recording in one auction does not consume the window for another" do
      user_id = 31

      auctions = [900, 901, 902]

      # Record an action in the first auction only
      [first | rest] = auctions
      RateLimiter.record_action(user_id, first)

      # The other auctions should still allow the user
      Enum.each(rest, fn aid ->
        assert :ok = RateLimiter.check_rate(user_id, aid),
               "Expected :ok for auction #{aid} which has no prior action"
      end)
    end
  end

  # ── init/0 idempotency ──────────────────────────────────────────────

  describe "init/0" do
    test "calling init/0 a second time is safe and returns :ok" do
      assert :ok = RateLimiter.init()
      assert :ok = RateLimiter.init()
    end
  end
end
