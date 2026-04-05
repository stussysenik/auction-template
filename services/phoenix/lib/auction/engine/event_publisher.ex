defmodule Auction.Engine.EventPublisher do
  @moduledoc """
  Publishes auction engine events to Redis pub/sub for cross-service consumption.

  All events are JSON-encoded and published to the `auction:events` channel.
  Downstream services (Rails API, notification workers, analytics) subscribe
  to this channel to react to real-time auction activity without polling.

  ## Event types

  - `auction:state_changed` — auction transitioned between states
  - `bid:confirmed` — a bid was accepted and persisted
  - `auction:ended` — auction closed with a winner and final price
  """

  require Logger

  @channel "auction:events"

  @doc "Publish a state transition event (e.g. pending → active, active → closing)."
  def publish_state_changed(auction_id, from, to) do
    publish(%{
      type: "auction:state_changed",
      auction_id: auction_id,
      from: to_string(from),
      to: to_string(to),
      timestamp: DateTime.utc_now() |> DateTime.to_iso8601()
    })
  end

  @doc "Publish a confirmed bid event after validation and persistence."
  def publish_bid_confirmed(auction_id, user_id, amount_cents) do
    publish(%{
      type: "bid:confirmed",
      auction_id: auction_id,
      user_id: user_id,
      amount_cents: amount_cents,
      timestamp: DateTime.utc_now() |> DateTime.to_iso8601()
    })
  end

  @doc "Publish an auction-ended event when a winner is determined."
  def publish_auction_ended(auction_id, winner_id, final_price_cents) do
    publish(%{
      type: "auction:ended",
      auction_id: auction_id,
      winner_id: winner_id,
      final_price_cents: final_price_cents,
      timestamp: DateTime.utc_now() |> DateTime.to_iso8601()
    })
  end

  defp publish(payload) do
    case Jason.encode(payload) do
      {:ok, json} ->
        Redix.command(:redix, ["PUBLISH", @channel, json])

      {:error, reason} ->
        Logger.error("Failed to encode event: #{inspect(reason)}")
        {:error, reason}
    end
  end
end
