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
  - `"close"` — `%{}` — artist closes the auction (open_bidding)

  ## Outbound broadcasts

  - `"bid:new"` — a new bid was placed
  - `"status:changed"` — auction status transition
  - `"extended"` — anti-snipe extension triggered
  - `"claim:success"` — a live_drop claim succeeded
  - `"purchase:success"` — a fixed_price purchase completed
  """
  use AuctionWeb, :channel

  alias Auction.Engine.{Server, Supervisor}

  @impl true
  def join("auction:" <> auction_id_str, _params, socket) do
    auction_id = String.to_integer(auction_id_str)

    # Ensure the auction engine process is running
    ensure_started(auction_id)

    case Server.get_state(auction_id) do
      {:ok, state} ->
        # Subscribe to PubSub for this auction so we can relay to the socket
        Phoenix.PubSub.subscribe(Auction.PubSub, "auction:#{auction_id}")

        {:ok, %{state: state}, assign(socket, :auction_id, auction_id)}

      {:error, reason} ->
        {:error, %{reason: to_string(reason)}}
    end
  end

  # ── Inbound: new_bid ────────────────────────────────────────────────

  @impl true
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

    case Server.claim(auction_id, user_id) do
      {:ok, result} ->
        {:reply, {:ok, result}, socket}

      {:error, reason} ->
        {:reply, {:error, %{reason: format_error(reason)}}, socket}
    end
  end

  # ── Inbound: purchase (fixed_price) ─────────────────────────────────

  def handle_in("purchase", _params, socket) do
    user_id = socket.assigns.user_id
    auction_id = socket.assigns.auction_id

    case Server.purchase(auction_id, user_id) do
      {:ok, result} ->
        {:reply, {:ok, result}, socket}

      {:error, reason} ->
        {:reply, {:error, %{reason: format_error(reason)}}, socket}
    end
  end

  # ── Inbound: close (artist action) ─────────────────────────────────

  def handle_in("close", _params, socket) do
    auction_id = socket.assigns.auction_id

    case Server.close(auction_id) do
      :ok ->
        {:reply, :ok, socket}

      {:error, reason} ->
        {:reply, {:error, %{reason: format_error(reason)}}, socket}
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

  defp ensure_started(auction_id) do
    case Supervisor.start_auction(auction_id) do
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
