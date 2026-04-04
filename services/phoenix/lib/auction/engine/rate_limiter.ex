defmodule Auction.Engine.RateLimiter do
  @moduledoc """
  ETS-backed token bucket rate limiter for auction channel actions.

  Tracks the last action timestamp per `{user_id, auction_id}` pair and
  enforces a minimum interval between successive actions. This prevents
  clients from hammering the claim/purchase endpoints faster than the
  server can process them.

  ## Usage

      # At application start (called by Application supervisor):
      RateLimiter.init()

      # In a channel handler — check before processing, record after success:
      case RateLimiter.check_rate(user_id, auction_id) do
        :ok ->
          # proceed, then:
          RateLimiter.record_action(user_id, auction_id)
        {:error, :rate_limited} ->
          {:reply, {:error, %{reason: "Too many requests. Please wait."}}, socket}
      end

  ## Configuration

  The minimum interval between actions is set by `@window_ms`. Adjust as
  needed; the default is 1 000 ms (1 second).
  """

  # Minimum milliseconds that must pass between two actions for the same
  # {user_id, auction_id} pair. Raise this value to enforce a stricter limit.
  @window_ms 1_000

  @doc """
  Creates the ETS table used by this module.

  Must be called once before any other function in this module. The
  application supervisor calls this during startup. Calling it a second
  time (e.g., during tests) is safe — the table is only created when it
  does not already exist.
  """
  @spec init() :: :ok
  def init do
    case :ets.whereis(__MODULE__) do
      :undefined ->
        :ets.new(__MODULE__, [:named_table, :public, :set, read_concurrency: true])
      _ ->
        :ok
    end

    :ok
  end

  @doc """
  Checks whether `user_id` is allowed to act in `auction_id` right now.

  Returns `:ok` when the user has not acted within the last `@window_ms`
  milliseconds (or has never acted). Returns `{:error, :rate_limited}`
  otherwise. Does **not** record the action itself — call `record_action/2`
  after a successful server call.
  """
  @spec check_rate(user_id :: term(), auction_id :: term()) ::
          :ok | {:error, :rate_limited}
  def check_rate(user_id, auction_id) do
    key = {user_id, auction_id}
    now = System.monotonic_time(:millisecond)

    case :ets.lookup(__MODULE__, key) do
      [{^key, last_ts}] when now - last_ts < @window_ms ->
        {:error, :rate_limited}

      _ ->
        :ok
    end
  end

  @doc """
  Records the current timestamp for `{user_id, auction_id}`.

  Call this immediately after a successful claim or purchase so that
  subsequent `check_rate/2` calls enforce the window correctly.
  """
  @spec record_action(user_id :: term(), auction_id :: term()) :: :ok
  def record_action(user_id, auction_id) do
    key = {user_id, auction_id}
    now = System.monotonic_time(:millisecond)
    :ets.insert(__MODULE__, {key, now})
    :ok
  end
end
