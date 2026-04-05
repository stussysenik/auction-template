defmodule Auction.Engine.Server do
  @moduledoc """
  GenServer that manages the real-time state of a single auction.

  Each auction gets its own process, registered via `Auction.Engine.Registry`.
  The server holds an `%Auction.Engine.State{}` struct in memory and handles:

  - **Timed auctions** (4.3): `Process.send_after` countdown with anti-snipe
    extension when bids arrive within the snipe window.
  - **Live drops** (4.4): Fixed price FIFO — `claim/2` decrements inventory,
    transitions to closing when inventory hits 0.
  - **Open bidding** (4.5): No timer — artist sends `:close` to end.
  - **Fixed price** (4.6): Single purchase, instant settlement via `purchase/2`.
  - **Bid validation** (4.8): Auction must be active, amount must exceed
    `current_price_cents + min_bid_increment_cents`.
  - **PubSub** (4.9): All state changes and bids are broadcast on
    `"auction:\#{auction_id}"`.
  - **Persistence** (4.11): Flushes to DB on every bid and every 5 seconds.
  - **Rehydration** (4.12): On `init/1`, loads state from DB if the auction exists.
  """
  use GenServer

  require Logger

  alias Auction.Engine.{State, StateMachine, DropQueue}
  alias Auction.Schemas
  alias Auction.Repo

  import Ecto.Query

  # How often we flush state to the database (milliseconds)
  @persist_interval_ms 5_000

  # ── Client API ──────────────────────────────────────────────────────

  @doc "Start a GenServer for the given auction, registered via the engine registry."
  def start_link(auction_id) do
    GenServer.start_link(__MODULE__, auction_id, name: via(auction_id))
  end

  @doc "Place a bid in a timed or open-bidding auction."
  def place_bid(auction_id, user_id, amount_cents) do
    GenServer.call(via(auction_id), {:place_bid, user_id, amount_cents})
  end

  @doc "Return the current public state of the auction."
  def get_state(auction_id) do
    GenServer.call(via(auction_id), :get_state)
  end

  @doc "Artist closes the auction (used in open_bidding mode or manual close)."
  def close(auction_id) do
    GenServer.call(via(auction_id), :close)
  end

  @doc "Claim a unit in a live_drop auction (FIFO, fixed price)."
  def claim(auction_id, user_id) do
    GenServer.call(via(auction_id), {:claim, user_id})
  end

  @doc "Purchase in a fixed_price auction (instant settlement)."
  def purchase(auction_id, user_id) do
    GenServer.call(via(auction_id), {:purchase, user_id})
  end

  @doc "Transition the auction to a new status (used by REST API)."
  def transition(auction_id, new_status) do
    GenServer.call(via(auction_id), {:transition, new_status})
  end

  defp via(auction_id) do
    {:via, Registry, {Auction.Engine.Registry, auction_id}}
  end

  # ── Server Callbacks ────────────────────────────────────────────────

  @impl true
  def init(auction_id) do
    # 4.12 — Rehydrate from DB
    case load_auction(auction_id) do
      {:ok, state} ->
        Logger.info("Engine started for auction #{auction_id} in status=#{state.status}")

        # Schedule periodic persistence
        persist_ref = schedule_persist()
        state = %{state | persist_ref: persist_ref}

        # If the auction is active and timed, restore the countdown timer
        state = maybe_start_timer(state)

        {:ok, state}

      {:error, :not_found} ->
        {:stop, {:shutdown, :auction_not_found}}
    end
  end

  # ── handle_call: get_state ──────────────────────────────────────────

  @impl true
  def handle_call(:get_state, _from, state) do
    {:reply, {:ok, State.to_public(state)}, state}
  end

  # ── handle_call: get_recent_bids ───────────────────────────────────
  # Returns the last N bids as lightweight maps for channel join hydration.

  def handle_call({:get_recent_bids, count}, _from, state) do
    recent =
      state.bids
      |> Enum.take(count)
      |> Enum.map(fn bid ->
        %{
          user_id: bid.user_id,
          amount_cents: bid.amount_cents,
          timestamp: bid.timestamp
        }
      end)

    {:reply, recent, state}
  end

  # ── handle_call: place_bid (4.3, 4.5, 4.8) ─────────────────────────

  def handle_call({:place_bid, user_id, amount_cents}, _from, state) do
    with :ok <- validate_bid_allowed(state),
         :ok <- validate_bid_amount(state, amount_cents) do
      now = DateTime.utc_now() |> DateTime.truncate(:second)

      bid_record = %{
        user_id: user_id,
        amount_cents: amount_cents,
        timestamp: now
      }

      new_state = %{
        state
        | current_price_cents: amount_cents,
          highest_bidder_id: user_id,
          bids: [bid_record | state.bids]
      }

      # Anti-snipe extension for timed auctions (4.3)
      new_state = maybe_extend_timer(new_state, now)

      # Persist bid to DB (4.11)
      persist_bid(new_state.auction_id, user_id, amount_cents)
      persist_auction_state(new_state)

      # Broadcast via PubSub (4.9)
      broadcast(new_state.auction_id, "bid:new", %{
        user_id: user_id,
        amount_cents: amount_cents,
        current_price_cents: amount_cents,
        bid_count: length(new_state.bids),
        ends_at: new_state.ends_at && DateTime.to_iso8601(new_state.ends_at)
      })

      log_event(new_state.auction_id, "bid_placed", %{
        user_id: user_id,
        amount_cents: amount_cents
      })

      # Publish to Redis for cross-service consumers
      Auction.Engine.EventPublisher.publish_bid_confirmed(
        new_state.auction_id,
        user_id,
        amount_cents
      )

      {:reply, {:ok, %{amount_cents: amount_cents, user_id: user_id}}, new_state}
    else
      {:error, reason} ->
        {:reply, {:error, reason}, state}
    end
  end

  # ── handle_call: close (4.5) ────────────────────────────────────────

  def handle_call(:close, _from, state) do
    case StateMachine.transition(state.status, "closing") do
      {:ok, "closing"} ->
        new_state = do_transition(state, "closing")
        {:reply, :ok, new_state}

      {:error, :invalid_transition, _, _} ->
        {:reply, {:error, :invalid_transition}, state}
    end
  end

  # ── handle_call: claim (4.4 — live_drop) ────────────────────────────

  def handle_call({:claim, user_id}, _from, %{mode: "live_drop"} = state) do
    with :ok <- validate_active(state),
         :ok <- validate_inventory(state) do
      new_inventory = state.inventory_count - 1

      new_state = %{state | inventory_count: new_inventory}

      # Record as a bid for tracking
      persist_bid(state.auction_id, user_id, state.current_price_cents)

      broadcast(state.auction_id, "claim:success", %{
        user_id: user_id,
        remaining: new_inventory
      })

      log_event(state.auction_id, "item_claimed", %{
        user_id: user_id,
        remaining: new_inventory
      })

      # If inventory is depleted, transition to closing (4.4)
      new_state =
        if new_inventory <= 0 do
          do_transition(new_state, "closing")
        else
          persist_auction_state(new_state)
          new_state
        end

      {:reply, {:ok, %{remaining: new_inventory}}, new_state}
    else
      {:error, reason} ->
        {:reply, {:error, reason}, state}
    end
  end

  def handle_call({:claim, _user_id}, _from, state) do
    {:reply, {:error, :not_live_drop}, state}
  end

  # ── handle_call: purchase (4.6 — fixed_price) ──────────────────────

  def handle_call({:purchase, user_id}, _from, %{mode: "fixed_price"} = state) do
    with :ok <- validate_active(state) do
      # Fixed price: immediate settlement
      persist_bid(state.auction_id, user_id, state.current_price_cents)

      log_event(state.auction_id, "purchase_completed", %{
        user_id: user_id,
        amount_cents: state.current_price_cents
      })

      broadcast(state.auction_id, "purchase:success", %{
        user_id: user_id,
        amount_cents: state.current_price_cents
      })

      # Move through closing -> closed -> settled
      new_state =
        state
        |> do_transition("closing")
        |> do_transition("closed")
        |> do_transition("settled")

      {:reply, {:ok, %{amount_cents: state.current_price_cents}}, new_state}
    else
      {:error, reason} ->
        {:reply, {:error, reason}, state}
    end
  end

  def handle_call({:purchase, _user_id}, _from, state) do
    {:reply, {:error, :not_fixed_price}, state}
  end

  # ── handle_call: transition (REST API driven) ──────────────────────

  def handle_call({:transition, new_status}, _from, state) do
    case StateMachine.transition(state.status, new_status) do
      {:ok, ^new_status} ->
        new_state = do_transition(state, new_status)
        {:reply, {:ok, State.to_public(new_state)}, new_state}

      {:error, :invalid_transition, _, _} ->
        {:reply, {:error, :invalid_transition}, state}
    end
  end

  # ── handle_info: timer_expired (4.3) ────────────────────────────────

  @impl true
  def handle_info(:timer_expired, state) do
    Logger.info("Timer expired for auction #{state.auction_id}")

    case StateMachine.transition(state.status, "closing") do
      {:ok, "closing"} ->
        new_state = do_transition(state, "closing")
        {:noreply, new_state}

      _other ->
        # Timer fired but auction is no longer active — ignore
        {:noreply, state}
    end
  end

  # ── handle_info: periodic persistence (4.11) ────────────────────────

  def handle_info(:persist, state) do
    persist_auction_state(state)
    persist_ref = schedule_persist()
    {:noreply, %{state | persist_ref: persist_ref}}
  end

  def handle_info(_msg, state) do
    {:noreply, state}
  end

  # ── Internal: State transitions ─────────────────────────────────────

  defp do_transition(state, new_status) do
    # Cancel existing timer if transitioning away from active
    state =
      if state.timer_ref && new_status != "active" do
        Process.cancel_timer(state.timer_ref)
        %{state | timer_ref: nil}
      else
        state
      end

    new_state = %{state | status: new_status}

    # Start timer if transitioning to active on a timed auction
    new_state = maybe_start_timer(new_state)

    persist_auction_state(new_state)

    broadcast(new_state.auction_id, "status:changed", %{
      status: new_status,
      ends_at: new_state.ends_at && DateTime.to_iso8601(new_state.ends_at)
    })

    log_event(new_state.auction_id, "state_changed", %{
      from: state.status,
      to: new_status
    })

    # Publish to Redis for cross-service consumers
    Auction.Engine.EventPublisher.publish_state_changed(
      state.auction_id,
      state.status,
      new_status
    )

    # When auction closes with a winner, publish the ended event
    if new_status == "closed" and state.highest_bidder_id do
      Auction.Engine.EventPublisher.publish_auction_ended(
        state.auction_id,
        state.highest_bidder_id,
        state.current_price_cents
      )
    end

    # For live_drop: freeze the queue when transitioning scheduled → active
    # so no new queue positions can be assigned once the drop is live.
    # Also broadcast drop:live so clients know to switch from queuing to claiming.
    if state.mode == "live_drop" and state.status == "scheduled" and new_status == "active" do
      DropQueue.freeze(state.auction_id)

      broadcast(state.auction_id, "drop:live", %{
        auction_id: state.auction_id,
        inventory_count: new_state.inventory_count
      })
    end

    new_state
  end

  # ── Internal: Timed auction timer (4.3) ─────────────────────────────

  defp maybe_start_timer(%{mode: "timed", status: "active"} = state) do
    cond do
      # If ends_at is set, compute remaining milliseconds
      state.ends_at != nil ->
        remaining_ms =
          state.ends_at
          |> DateTime.diff(DateTime.utc_now() |> DateTime.truncate(:second), :millisecond)
          |> max(0)

        ref = Process.send_after(self(), :timer_expired, remaining_ms)
        %{state | timer_ref: ref}

      # If duration_minutes is set but no ends_at yet, compute ends_at
      state.duration_minutes != nil ->
        ends_at = DateTime.add(DateTime.utc_now() |> DateTime.truncate(:second), state.duration_minutes * 60, :second)
        remaining_ms = state.duration_minutes * 60 * 1_000
        ref = Process.send_after(self(), :timer_expired, remaining_ms)
        %{state | timer_ref: ref, ends_at: ends_at}

      true ->
        state
    end
  end

  defp maybe_start_timer(state), do: state

  # Anti-snipe: if a bid arrives within `anti_snipe_seconds` of ends_at,
  # extend by `anti_snipe_extension_seconds` (4.3)
  defp maybe_extend_timer(%{mode: "timed", status: "active"} = state, now) do
    snipe_window = state.anti_snipe_seconds || 30
    extension = state.anti_snipe_extension_seconds || 120

    case state.ends_at do
      nil ->
        state

      ends_at ->
        seconds_remaining = DateTime.diff(ends_at, now, :second)

        if seconds_remaining <= snipe_window and seconds_remaining > 0 do
          # Cancel old timer
          if state.timer_ref, do: Process.cancel_timer(state.timer_ref)

          new_ends_at = DateTime.add(ends_at, extension, :second)
          remaining_ms = DateTime.diff(new_ends_at, now, :millisecond) |> max(0)
          ref = Process.send_after(self(), :timer_expired, remaining_ms)

          broadcast(state.auction_id, "extended", %{
            new_ends_at: DateTime.to_iso8601(new_ends_at),
            reason: "anti_snipe"
          })

          log_event(state.auction_id, "extended", %{
            old_ends_at: DateTime.to_iso8601(ends_at),
            new_ends_at: DateTime.to_iso8601(new_ends_at)
          })

          %{state | ends_at: new_ends_at, timer_ref: ref}
        else
          state
        end
    end
  end

  defp maybe_extend_timer(state, _now), do: state

  # ── Internal: Bid validation (4.8) ──────────────────────────────────

  defp validate_bid_allowed(%{status: "active", mode: mode})
       when mode in ["timed", "open_bidding"],
       do: :ok

  defp validate_bid_allowed(%{status: status}) when status != "active",
    do: {:error, :auction_not_active}

  defp validate_bid_allowed(%{mode: mode}),
    do: {:error, {:wrong_mode, mode}}

  defp validate_bid_amount(state, amount_cents) do
    min_required = (state.current_price_cents || state.starting_price_cents) + (state.min_bid_increment_cents || 100)

    if amount_cents >= min_required do
      :ok
    else
      {:error, {:bid_too_low, min_required}}
    end
  end

  defp validate_active(%{status: "active"}), do: :ok
  defp validate_active(_state), do: {:error, :auction_not_active}

  defp validate_inventory(%{inventory_count: count}) when is_integer(count) and count > 0,
    do: :ok

  defp validate_inventory(_state), do: {:error, :no_inventory}

  # ── Internal: DB persistence (4.11, 4.12) ───────────────────────────

  defp load_auction(auction_id) do
    query =
      from a in Schemas.Auction,
        where: a.id == ^auction_id,
        preload: [bids: ^from(b in Schemas.Bid, order_by: [desc: b.amount_cents])]

    case Repo.one(query) do
      nil -> {:error, :not_found}
      auction -> {:ok, State.from_schema(auction)}
    end
  end

  defp persist_auction_state(state) do
    Repo.get(Schemas.Auction, state.auction_id)
    |> case do
      nil ->
        Logger.warning("Cannot persist — auction #{state.auction_id} not in DB")

      auction ->
        auction
        |> Ecto.Changeset.change(%{
          status: state.status,
          current_price_cents: state.current_price_cents,
          ends_at: state.ends_at,
          inventory_count: state.inventory_count
        })
        |> Repo.update()
    end
  end

  defp persist_bid(auction_id, user_id, amount_cents) do
    %Schemas.Bid{}
    |> Schemas.Bid.changeset(%{
      auction_id: auction_id,
      user_id: user_id,
      amount_cents: amount_cents
    })
    |> Repo.insert()
  end

  defp log_event(auction_id, event_type, metadata) do
    %Schemas.AuctionEvent{}
    |> Schemas.AuctionEvent.changeset(%{
      auction_id: auction_id,
      event_type: event_type,
      metadata: metadata
    })
    |> Repo.insert()
  end

  # ── Internal: PubSub broadcasting (4.9) ─────────────────────────────

  defp broadcast(auction_id, event, payload) do
    Phoenix.PubSub.broadcast(
      Auction.PubSub,
      "auction:#{auction_id}",
      {event, payload}
    )
  end

  # ── Internal: Scheduling ────────────────────────────────────────────

  defp schedule_persist do
    Process.send_after(self(), :persist, @persist_interval_ms)
  end
end
