defmodule Auction.Engine.DropQueue do
  @moduledoc """
  GenServer that manages the join queue for a single live-drop auction.

  Each live-drop auction gets its own `DropQueue` process, registered in
  `Auction.Engine.Registry` under the key `"queue:\#{auction_id}"` (distinct
  from the auction `Server` process, which is registered under the bare
  `auction_id` integer).

  ## Responsibilities

  - Assigns monotonically increasing queue positions starting at 1.
  - Deduplicates joins — calling `join/2` for a user already in the queue
    returns the existing position rather than inserting a duplicate.
  - Supports a frozen state where no new users may join (typically called
    at drop-open time so the queue is locked-in before fulfillment begins).

  ## State

  ```elixir
  %{
    queue: [{user_id, position, joined_at}],  # ordered by insertion
    frozen: boolean(),
    next_position: pos_integer()
  }
  ```

  `queue` is stored newest-first for O(1) prepend; lookups iterate the full
  list, which is acceptable given expected queue sizes (<10 k entries).
  """

  use GenServer

  require Logger

  # ── Client API ──────────────────────────────────────────────────────────

  @doc """
  Start a `DropQueue` GenServer for the given `auction_id`.

  Registered via `Auction.Engine.Registry` so it can be looked up by any
  process without holding a pid.
  """
  @spec start_link(integer()) :: GenServer.on_start()
  def start_link(auction_id) do
    GenServer.start_link(__MODULE__, auction_id, name: via(auction_id))
  end

  @doc """
  Add `user_id` to the queue for `auction_id`.

  Returns `{:ok, position, total}` where:
  - `position` is the user's 1-based queue position.
  - `total` is the current queue size after joining.

  If the user is already in the queue their existing position is returned
  unchanged (idempotent). Returns `{:error, :frozen}` if the queue is frozen.
  """
  @spec join(integer(), integer()) ::
          {:ok, pos_integer(), pos_integer()} | {:error, :frozen}
  def join(auction_id, user_id) do
    GenServer.call(via(auction_id), {:join, user_id})
  end

  @doc """
  Return the queue position for `user_id`.

  Returns `{:ok, position}` or `:not_in_queue` if the user has not joined.
  """
  @spec get_position(integer(), integer()) :: {:ok, pos_integer()} | :not_in_queue
  def get_position(auction_id, user_id) do
    GenServer.call(via(auction_id), {:get_position, user_id})
  end

  @doc """
  Return the number of users currently in the queue.
  """
  @spec get_size(integer()) :: non_neg_integer()
  def get_size(auction_id) do
    GenServer.call(via(auction_id), :get_size)
  end

  @doc """
  Freeze the queue, preventing any new joins.

  Idempotent — calling `freeze/1` on an already-frozen queue is a no-op.
  Returns `:ok`.
  """
  @spec freeze(integer()) :: :ok
  def freeze(auction_id) do
    GenServer.call(via(auction_id), :freeze)
  end

  # ── Registry helper ─────────────────────────────────────────────────────

  # Uses a string key so the queue process never collides with the auction
  # Server process, which is registered under the bare integer auction_id.
  defp via(auction_id) do
    {:via, Registry, {Auction.Engine.Registry, "queue:#{auction_id}"}}
  end

  # ── Server Callbacks ────────────────────────────────────────────────────

  @impl true
  def init(auction_id) do
    Logger.info("DropQueue started for auction #{auction_id}")

    state = %{
      auction_id: auction_id,
      queue: [],
      frozen: false,
      next_position: 1
    }

    {:ok, state}
  end

  # ── handle_call: join ───────────────────────────────────────────────────

  @impl true
  def handle_call({:join, _user_id}, _from, %{frozen: true} = state) do
    {:reply, {:error, :frozen}, state}
  end

  def handle_call({:join, user_id}, _from, state) do
    case find_entry(state.queue, user_id) do
      {:found, position} ->
        # User is already in the queue — return existing position, no mutation.
        total = length(state.queue)
        {:reply, {:ok, position, total}, state}

      :not_found ->
        position = state.next_position
        entry = {user_id, position, DateTime.utc_now()}

        new_state = %{
          state
          | queue: [entry | state.queue],
            next_position: position + 1
        }

        total = length(new_state.queue)

        Logger.debug(
          "DropQueue auction=#{state.auction_id} user=#{user_id} position=#{position} total=#{total}"
        )

        {:reply, {:ok, position, total}, new_state}
    end
  end

  # ── handle_call: get_position ───────────────────────────────────────────

  def handle_call({:get_position, user_id}, _from, state) do
    reply =
      case find_entry(state.queue, user_id) do
        {:found, position} -> {:ok, position}
        :not_found -> :not_in_queue
      end

    {:reply, reply, state}
  end

  # ── handle_call: get_size ───────────────────────────────────────────────

  def handle_call(:get_size, _from, state) do
    {:reply, length(state.queue), state}
  end

  # ── handle_call: freeze ─────────────────────────────────────────────────

  def handle_call(:freeze, _from, state) do
    Logger.info("DropQueue frozen for auction #{state.auction_id} (#{length(state.queue)} users)")
    {:reply, :ok, %{state | frozen: true}}
  end

  # ── Internal helpers ─────────────────────────────────────────────────────

  # Linear scan over `{user_id, position, joined_at}` tuples.
  # Returns `{:found, position}` or `:not_found`.
  defp find_entry(queue, user_id) do
    case Enum.find(queue, fn {uid, _pos, _at} -> uid == user_id end) do
      {_uid, position, _at} -> {:found, position}
      nil -> :not_found
    end
  end
end
