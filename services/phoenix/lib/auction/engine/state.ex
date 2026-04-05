defmodule Auction.Engine.State do
  @moduledoc """
  In-memory state struct held by each auction GenServer.

  This struct is the single source of truth while the auction is live.
  It is periodically flushed to the database (see `Auction.Engine.Server`)
  and rehydrated on GenServer restart.

  ## Fields

  - `auction_id` — primary key linking to `auction_auctions`
  - `mode` — one of `"timed"`, `"live_drop"`, `"open_bidding"`, `"fixed_price"`
  - `status` — current lifecycle state (draft, scheduled, active, closing, closed, settled)
  - `starting_price_cents` — opening bid / fixed price
  - `current_price_cents` — highest bid so far (or starting price if no bids)
  - `currency` — ISO 4217 code, default "USD"
  - `min_bid_increment_cents` — minimum amount a new bid must exceed current price by
  - `duration_minutes` — total auction duration for timed mode
  - `starts_at` — scheduled start time
  - `ends_at` — computed end time (may shift with anti-snipe extensions)
  - `inventory_count` — remaining units for live_drop / fixed_price modes
  - `anti_snipe_seconds` — window before end where bids trigger extension
  - `anti_snipe_extension_seconds` — how many seconds to extend on anti-snipe
  - `bids` — ordered list of `%{user_id, amount_cents, timestamp}` maps
  - `highest_bidder_id` — user_id of the current leader
  - `artist_id` — the auction owner
  - `timer_ref` — reference to the active `Process.send_after` timer (not persisted)
  - `persist_ref` — reference to the periodic persistence timer (not persisted)
  """

  @enforce_keys [:auction_id, :mode, :status, :starting_price_cents, :artist_id]
  defstruct [
    :auction_id,
    :mode,
    :status,
    :starting_price_cents,
    :current_price_cents,
    :currency,
    :min_bid_increment_cents,
    :duration_minutes,
    :starts_at,
    :ends_at,
    :inventory_count,
    :anti_snipe_seconds,
    :anti_snipe_extension_seconds,
    :highest_bidder_id,
    :artist_id,
    :timer_ref,
    :persist_ref,
    bids: []
  ]

  @type t :: %__MODULE__{
          auction_id: integer(),
          mode: String.t(),
          status: String.t(),
          starting_price_cents: integer(),
          current_price_cents: integer() | nil,
          currency: String.t() | nil,
          min_bid_increment_cents: integer() | nil,
          duration_minutes: integer() | nil,
          starts_at: DateTime.t() | nil,
          ends_at: DateTime.t() | nil,
          inventory_count: integer() | nil,
          anti_snipe_seconds: integer() | nil,
          anti_snipe_extension_seconds: integer() | nil,
          highest_bidder_id: integer() | nil,
          artist_id: integer(),
          timer_ref: reference() | nil,
          persist_ref: reference() | nil,
          bids: [map()]
        }

  @doc """
  Build an `%Auction.Engine.State{}` from an `%Auction.Schemas.Auction{}` record.

  Loads the last N bids from the association (if preloaded) to populate
  the in-memory bid list and derive `highest_bidder_id`.
  """
  @spec from_schema(Auction.Schemas.Auction.t()) :: t()
  def from_schema(%Auction.Schemas.Auction{} = auction) do
    bids =
      case auction.bids do
        %Ecto.Association.NotLoaded{} ->
          []

        loaded_bids ->
          loaded_bids
          |> Enum.sort_by(& &1.amount_cents, :desc)
          |> Enum.map(fn b ->
            %{
              user_id: b.user_id,
              amount_cents: b.amount_cents,
              timestamp: b.inserted_at
            }
          end)
      end

    highest_bidder_id =
      case bids do
        [top | _] -> top.user_id
        [] -> nil
      end

    %__MODULE__{
      auction_id: auction.id,
      mode: auction.mode,
      status: auction.status,
      starting_price_cents: auction.starting_price_cents,
      current_price_cents: auction.current_price_cents || auction.starting_price_cents,
      currency: auction.currency,
      min_bid_increment_cents: auction.min_bid_increment_cents,
      duration_minutes: auction.duration_minutes,
      starts_at: auction.starts_at,
      ends_at: auction.ends_at,
      inventory_count: auction.inventory_count,
      anti_snipe_seconds: auction.anti_snipe_seconds,
      anti_snipe_extension_seconds: auction.anti_snipe_extension_seconds,
      artist_id: auction.artist_id,
      highest_bidder_id: highest_bidder_id,
      bids: bids
    }
  end

  @doc """
  Returns a JSON-safe map of the state (strips timer references and
  internal fields that should not leak to clients).
  """
  @spec to_public(t()) :: map()
  def to_public(%__MODULE__{} = state) do
    %{
      auction_id: state.auction_id,
      artist_id: state.artist_id,
      mode: state.mode,
      status: state.status,
      current_price_cents: state.current_price_cents,
      currency: state.currency,
      min_bid_increment_cents: state.min_bid_increment_cents,
      starts_at: state.starts_at && DateTime.to_iso8601(state.starts_at),
      ends_at: state.ends_at && DateTime.to_iso8601(state.ends_at),
      inventory_count: state.inventory_count,
      highest_bidder_id: state.highest_bidder_id,
      bid_count: length(state.bids)
    }
  end
end
