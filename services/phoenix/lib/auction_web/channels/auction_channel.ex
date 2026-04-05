defmodule AuctionWeb.AuctionChannel do
  @moduledoc """
  WebSocket channel for real-time auction interaction.

  Clients join `"auction:123"` to receive live bid updates, status
  changes, anti-snipe extensions, and inventory changes. Authenticated
  users can also push events to place bids, claim items, or purchase.

  ## Inbound events

  - `"new_bid"` — `%{"amount" => integer}` — place a bid (timed / open_bidding)
  - `"claim"` — `%{}` — claim a unit (live_drop)
  - `"purchase"` — `%{}` — buy at fixed price (fixed_price)
  - `"close"` — `%{}` — artist/admin closes the auction (open_bidding)

  ## Outbound broadcasts

  - `"bid:new"` — a new bid was placed
  - `"status:changed"` — auction status transition
  - `"extended"` — anti-snipe extension triggered
  - `"claim:success"` — a live_drop claim succeeded
  - `"purchase:success"` — a fixed_price purchase completed

  ## Join reply

  On successful join the server replies with:

      %{
        state: %{status, current_price_cents, ends_at, inventory_count,
                 highest_bidder_id, bid_count, ...},
        recent_bids: [%{user_id, amount_cents, timestamp}, ...]  # last 10
      }
  """
  use AuctionWeb, :channel

  alias Auction.Engine.{Server, Supervisor, RateLimiter, DropQueue}

  @impl true
  def join("auction:" <> auction_id_str, _params, socket) do
    auction_id = String.to_integer(auction_id_str)

    # Ensure the auction engine process is running
    ensure_started(auction_id)

    case Server.get_state(auction_id) do
      {:ok, state} ->
        # Subscribe to PubSub for this auction so we can relay to the socket
        Phoenix.PubSub.subscribe(Auction.PubSub, "auction:#{auction_id}")

        # 12.1 — Return the last 10 bids for immediate hydration on join.
        # `state.bids` is not present in the public state map, so we pull
        # recent bids from the full state via a dedicated helper.
        recent_bids = fetch_recent_bids(auction_id)

        reply = %{state: state, recent_bids: recent_bids}

        # For scheduled live_drop auctions, include queue metadata so the
        # client can display queue position and size immediately on join.
        reply =
          if state.mode == "live_drop" and state.status == "scheduled" do
            ensure_drop_queue_started(auction_id)
            user_id = socket.assigns.user_id

            queue_position =
              case DropQueue.get_position(auction_id, user_id) do
                {:ok, pos} -> pos
                :not_in_queue -> nil
              end

            queue_size = DropQueue.get_size(auction_id)

            Map.merge(reply, %{queue_position: queue_position, queue_size: queue_size})
          else
            reply
          end

        {:ok, reply, assign(socket, :auction_id, auction_id)}

      {:error, reason} ->
        {:error, %{reason: to_string(reason)}}
    end
  end

  # ── Inbound: queue:join (live_drop pre-drop queue) ──────────────────
  #
  # Clients call this before the drop goes live to secure a position in the
  # FIFO queue. Validated conditions:
  #   - mode must be "live_drop" (queue concept only applies to drops)
  #   - status must be "scheduled" (once live, clients claim directly)

  @impl true
  def handle_in("queue:join", _params, socket) do
    auction_id = socket.assigns.auction_id
    user_id = socket.assigns.user_id

    case Server.get_state(auction_id) do
      {:ok, %{mode: "live_drop", status: "scheduled"}} ->
        ensure_drop_queue_started(auction_id)

        case DropQueue.join(auction_id, user_id) do
          {:ok, position, queue_size} ->
            # Notify all subscribers of the updated queue depth
            broadcast!(socket, "queue:updated", %{queue_size: queue_size})
            {:reply, {:ok, %{position: position, queue_size: queue_size}}, socket}

          {:error, :frozen} ->
            {:reply, {:error, %{reason: "Drop is already live. Claim directly."}}, socket}
        end

      {:ok, %{mode: "live_drop"}} ->
        {:reply, {:error, %{reason: "Drop is already live. Claim directly."}}, socket}

      {:ok, _state} ->
        {:reply, {:error, %{reason: "Queue is only available for live drop auctions"}}, socket}

      {:error, reason} ->
        {:reply, {:error, %{reason: format_error(reason)}}, socket}
    end
  end

  # ── Inbound: new_bid ────────────────────────────────────────────────

  def handle_in("new_bid", %{"amount" => amount}, socket) do
    user_id = socket.assigns.user_id
    auction_id = socket.assigns.auction_id

    case Server.place_bid(auction_id, user_id, amount) do
      {:ok, bid} ->
        # The Server already broadcasts via PubSub; we reply :ok to the sender
        {:reply, {:ok, %{bid: bid}}, socket}

      {:error, reason} ->
        {:reply, {:error, %{reason: format_error(reason)}}, socket}
    end
  end

  # ── Inbound: claim (live_drop) ──────────────────────────────────────

  def handle_in("claim", _params, socket) do
    user_id = socket.assigns.user_id
    auction_id = socket.assigns.auction_id

    with :ok <- RateLimiter.check_rate(user_id, auction_id),
         {:ok, result} <- Server.claim(auction_id, user_id) do
      RateLimiter.record_action(user_id, auction_id)
      {:reply, {:ok, result}, socket}
    else
      {:error, :rate_limited} ->
        {:reply, {:error, %{reason: "Too many requests. Please wait."}}, socket}

      {:error, reason} ->
        {:reply, {:error, %{reason: format_error(reason)}}, socket}
    end
  end

  # ── Inbound: purchase (fixed_price) ─────────────────────────────────

  def handle_in("purchase", _params, socket) do
    user_id = socket.assigns.user_id
    auction_id = socket.assigns.auction_id

    with :ok <- RateLimiter.check_rate(user_id, auction_id),
         {:ok, result} <- Server.purchase(auction_id, user_id) do
      RateLimiter.record_action(user_id, auction_id)
      {:reply, {:ok, result}, socket}
    else
      {:error, :rate_limited} ->
        {:reply, {:error, %{reason: "Too many requests. Please wait."}}, socket}

      {:error, reason} ->
        {:reply, {:error, %{reason: format_error(reason)}}, socket}
    end
  end

  # ── Inbound: close (artist / admin action) ─────────────────────────
  #
  # Authorization:
  # - Admins can close any auction.
  # - Artists can only close auctions they own (artist_id matches).
  # - All other roles are rejected.
  # - Legacy token-based connections (no role assign) are rejected.

  def handle_in("close", _params, socket) do
    role = Map.get(socket.assigns, :role)
    user_id = socket.assigns.user_id
    auction_id = socket.assigns.auction_id

    cond do
      role in ["admin", :admin] ->
        handle_close(socket)

      role in ["artist", :artist] ->
        # Artists may only close their own auctions
        case Server.get_state(auction_id) do
          {:ok, state} ->
            if state.artist_id == user_id do
              handle_close(socket)
            else
              {:reply,
               {:error, %{reason: "Not authorized to close this auction"}},
               socket}
            end

          {:error, reason} ->
            {:reply, {:error, %{reason: format_error(reason)}}, socket}
        end

      true ->
        {:reply,
         {:error, %{reason: "Only artists and admins can close auctions"}},
         socket}
    end
  end

  # ── PubSub relay — forward engine broadcasts to WebSocket clients ──

  @impl true
  def handle_info({event, payload}, socket) when is_binary(event) do
    push(socket, event, payload)
    {:noreply, socket}
  end

  def handle_info(_msg, socket) do
    {:noreply, socket}
  end

  # ── Helpers ─────────────────────────────────────────────────────────

  defp handle_close(socket) do
    case Server.close(socket.assigns.auction_id) do
      :ok ->
        {:reply, :ok, socket}

      {:error, reason} ->
        {:reply, {:error, %{reason: format_error(reason)}}, socket}
    end
  end

  # Fetch the last 10 bids directly from the engine's full state.
  # The public state map intentionally omits the bids list (it only
  # exposes `bid_count`), so we make a second call to parse the
  # raw GenServer state. Because `get_state` already returns the
  # public projection, we reach into the GenServer process to grab
  # the bids. For now we make a targeted call that returns the
  # needed slice.
  #
  # NOTE: Server.get_state/1 returns the *public* map which only has
  # `bid_count`. We need the actual bid entries. We call the process
  # directly with a :get_recent_bids message, falling back gracefully.
  defp fetch_recent_bids(auction_id) do
    try do
      GenServer.call(via(auction_id), {:get_recent_bids, 10})
    catch
      :exit, _ -> []
    end
  end

  defp via(auction_id) do
    {:via, Registry, {Auction.Engine.Registry, auction_id}}
  end

  defp ensure_started(auction_id) do
    case Supervisor.start_auction(auction_id) do
      {:ok, _pid} -> :ok
      {:error, {:already_started, _pid}} -> :ok
      {:error, reason} -> {:error, reason}
    end
  end

  defp ensure_drop_queue_started(auction_id) do
    case DynamicSupervisor.start_child(Auction.Engine.Supervisor, {DropQueue, auction_id}) do
      {:ok, _pid} -> :ok
      {:error, {:already_started, _pid}} -> :ok
      {:error, reason} -> {:error, reason}
    end
  end

  defp format_error({:bid_too_low, min}),
    do: "Bid must be at least #{min} cents"

  defp format_error({:wrong_mode, mode}),
    do: "This action is not supported for #{mode} auctions"

  defp format_error(:auction_not_active),
    do: "Auction is not currently active"

  defp format_error(:no_inventory),
    do: "No inventory remaining"

  defp format_error(:not_live_drop),
    do: "Claim is only available for live drop auctions"

  defp format_error(:not_fixed_price),
    do: "Purchase is only available for fixed price auctions"

  defp format_error(:invalid_transition),
    do: "Invalid status transition"

  defp format_error(other),
    do: to_string(other)
end
