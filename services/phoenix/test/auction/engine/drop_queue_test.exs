defmodule Auction.Engine.DropQueueTest do
  @moduledoc """
  Tests for the DropQueue GenServer.

  Verifies join ordering, idempotency, freeze behaviour, queue size
  reporting, and position lookups. Each test starts its own DropQueue
  process under the test supervision tree to avoid cross-test leakage.
  """
  use ExUnit.Case, async: true

  alias Auction.Engine.DropQueue

  # Each test gets a unique auction ID so queue processes never collide.
  # We derive it from a monotonically increasing integer.
  defp unique_auction_id do
    System.unique_integer([:positive])
  end

  # Start a DropQueue under the test's supervision tree and return the
  # auction_id so the test can address the process.
  defp start_queue(auction_id) do
    start_supervised!({DropQueue, auction_id})
    auction_id
  end

  # ── Join returns incrementing positions ────────────────────────────

  describe "join/2 — position assignment" do
    test "first user gets position 1" do
      aid = start_queue(unique_auction_id())

      assert {:ok, 1, 1} = DropQueue.join(aid, 101)
    end

    test "second user gets position 2" do
      aid = start_queue(unique_auction_id())

      {:ok, 1, 1} = DropQueue.join(aid, 201)
      assert {:ok, 2, 2} = DropQueue.join(aid, 202)
    end

    test "positions are strictly monotonically increasing" do
      aid = start_queue(unique_auction_id())

      positions =
        Enum.map(1..5, fn i ->
          {:ok, pos, _total} = DropQueue.join(aid, 300 + i)
          pos
        end)

      assert positions == [1, 2, 3, 4, 5]
    end

    test "total reflects the queue length after each join" do
      aid = start_queue(unique_auction_id())

      {:ok, 1, 1} = DropQueue.join(aid, 401)
      {:ok, 2, 2} = DropQueue.join(aid, 402)
      {:ok, 3, 3} = DropQueue.join(aid, 403)
    end
  end

  # ── Duplicate join idempotency ──────────────────────────────────────

  describe "join/2 — idempotency" do
    test "joining twice returns the same position both times" do
      aid = start_queue(unique_auction_id())

      {:ok, pos_first, _} = DropQueue.join(aid, 501)
      {:ok, pos_second, _} = DropQueue.join(aid, 501)

      assert pos_first == pos_second
      assert pos_first == 1
    end

    test "duplicate join does not increment the queue size" do
      aid = start_queue(unique_auction_id())

      DropQueue.join(aid, 601)
      DropQueue.join(aid, 602)
      # Re-join existing user
      DropQueue.join(aid, 601)

      assert DropQueue.get_size(aid) == 2
    end

    test "duplicate join returns the existing position, not a new one" do
      aid = start_queue(unique_auction_id())

      # User 701 → position 1
      {:ok, 1, 1} = DropQueue.join(aid, 701)
      # User 702 → position 2
      {:ok, 2, 2} = DropQueue.join(aid, 702)
      # User 701 again → must still be position 1, not 3
      {:ok, pos, _total} = DropQueue.join(aid, 701)
      assert pos == 1
    end
  end

  # ── Freeze prevents new joins ───────────────────────────────────────

  describe "freeze/1" do
    test "freeze prevents new users from joining" do
      aid = start_queue(unique_auction_id())

      DropQueue.join(aid, 801)
      :ok = DropQueue.freeze(aid)

      assert {:error, :frozen} = DropQueue.join(aid, 802)
    end

    test "freeze is idempotent — freezing twice returns :ok both times" do
      aid = start_queue(unique_auction_id())

      assert :ok = DropQueue.freeze(aid)
      assert :ok = DropQueue.freeze(aid)
    end

    test "freeze does not affect users already in the queue" do
      aid = start_queue(unique_auction_id())

      {:ok, pos, _} = DropQueue.join(aid, 901)
      :ok = DropQueue.freeze(aid)

      # Existing user can still query their position
      assert {:ok, ^pos} = DropQueue.get_position(aid, 901)
    end

    test "queue size stays unchanged after freeze" do
      aid = start_queue(unique_auction_id())

      DropQueue.join(aid, 1001)
      DropQueue.join(aid, 1002)
      size_before = DropQueue.get_size(aid)

      :ok = DropQueue.freeze(aid)

      assert DropQueue.get_size(aid) == size_before
    end
  end

  # ── get_size/1 ──────────────────────────────────────────────────────

  describe "get_size/1" do
    test "empty queue has size 0" do
      aid = start_queue(unique_auction_id())

      assert DropQueue.get_size(aid) == 0
    end

    test "size reflects the number of distinct users who have joined" do
      aid = start_queue(unique_auction_id())

      DropQueue.join(aid, 1101)
      DropQueue.join(aid, 1102)
      DropQueue.join(aid, 1103)

      assert DropQueue.get_size(aid) == 3
    end

    test "size does not grow when the same user joins multiple times" do
      aid = start_queue(unique_auction_id())

      DropQueue.join(aid, 1201)
      DropQueue.join(aid, 1201)
      DropQueue.join(aid, 1201)

      assert DropQueue.get_size(aid) == 1
    end
  end

  # ── get_position/2 ──────────────────────────────────────────────────

  describe "get_position/2" do
    test "returns :not_in_queue for a user who has not joined" do
      aid = start_queue(unique_auction_id())

      assert :not_in_queue = DropQueue.get_position(aid, 9999)
    end

    test "returns {:ok, position} for a user who has joined" do
      aid = start_queue(unique_auction_id())

      {:ok, 1, 1} = DropQueue.join(aid, 1301)

      assert {:ok, 1} = DropQueue.get_position(aid, 1301)
    end

    test "returns correct position for each user independently" do
      aid = start_queue(unique_auction_id())

      {:ok, 1, 1} = DropQueue.join(aid, 1401)
      {:ok, 2, 2} = DropQueue.join(aid, 1402)
      {:ok, 3, 3} = DropQueue.join(aid, 1403)

      assert {:ok, 1} = DropQueue.get_position(aid, 1401)
      assert {:ok, 2} = DropQueue.get_position(aid, 1402)
      assert {:ok, 3} = DropQueue.get_position(aid, 1403)
    end

    test ":not_in_queue for a user after the queue is frozen" do
      aid = start_queue(unique_auction_id())

      :ok = DropQueue.freeze(aid)

      # Never joined — freeze or not, they're not in the queue
      assert :not_in_queue = DropQueue.get_position(aid, 1501)
    end
  end
end
