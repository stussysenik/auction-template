defmodule Auction.Schemas.Auction do
  @moduledoc """
  Phoenix-owned schema for the `auction_auctions` table.

  This is the central record for every auction on the platform.
  It supports four modes — `timed`, `live_drop`, `open_bidding`,
  and `fixed_price` — each with slightly different lifecycle rules.

  ## Status lifecycle

      draft -> scheduled -> active -> closing -> closed -> settled

  State transitions are enforced via `status_changeset/2`, which
  validates that only legal transitions occur. The anti-snipe
  fields (`anti_snipe_seconds`, `anti_snipe_extension_seconds`)
  control automatic deadline extension when late bids arrive.
  """
  use Ecto.Schema
  import Ecto.Changeset

  @modes ~w(timed live_drop open_bidding fixed_price)
  @statuses ~w(draft scheduled active closing closed settled)

  # Legal state transitions: current_status => [allowed next statuses]
  @transitions %{
    "draft" => ["scheduled", "active"],
    "scheduled" => ["active", "draft"],
    "active" => ["closing", "closed"],
    "closing" => ["closed"],
    "closed" => ["settled"],
    "settled" => []
  }

  schema "auction_auctions" do
    field :mode, :string
    field :status, :string, default: "draft"
    field :starting_price_cents, :integer
    field :currency, :string, default: "USD"
    field :current_price_cents, :integer
    field :duration_minutes, :integer
    field :starts_at, :utc_datetime
    field :ends_at, :utc_datetime
    field :inventory_count, :integer
    field :min_bid_increment_cents, :integer, default: 100
    field :anti_snipe_seconds, :integer, default: 30
    field :anti_snipe_extension_seconds, :integer, default: 120

    belongs_to :artwork, Auction.Schemas.Artwork
    belongs_to :artist, Auction.Schemas.Artist

    has_many :bids, Auction.Schemas.Bid
    has_many :events, Auction.Schemas.AuctionEvent
    has_many :watchers, Auction.Schemas.Watcher

    timestamps()
  end

  @doc """
  Changeset for creating a new auction.

  Requires `artwork_id`, `artist_id`, `mode`, and `starting_price_cents`.
  Optional fields like `duration_minutes`, `starts_at`, `ends_at`,
  `inventory_count`, and anti-snipe settings can be provided at creation
  or updated later while the auction is still in draft.
  """
  def changeset(auction, attrs) do
    auction
    |> cast(attrs, [
      :artwork_id,
      :artist_id,
      :mode,
      :status,
      :starting_price_cents,
      :currency,
      :current_price_cents,
      :duration_minutes,
      :starts_at,
      :ends_at,
      :inventory_count,
      :min_bid_increment_cents,
      :anti_snipe_seconds,
      :anti_snipe_extension_seconds
    ])
    |> validate_required([:artwork_id, :artist_id, :mode, :starting_price_cents])
    |> validate_inclusion(:mode, @modes)
    |> validate_inclusion(:status, @statuses)
    |> validate_number(:starting_price_cents, greater_than: 0)
    |> validate_number(:min_bid_increment_cents, greater_than: 0)
    |> validate_number(:anti_snipe_seconds, greater_than_or_equal_to: 0)
    |> validate_number(:anti_snipe_extension_seconds, greater_than_or_equal_to: 0)
    |> validate_length(:currency, is: 3)
    |> foreign_key_constraint(:artwork_id)
    |> foreign_key_constraint(:artist_id)
  end

  @doc """
  Changeset for transitioning an auction's status.

  Enforces that only legal transitions are allowed. For example,
  a `draft` auction can move to `scheduled` or `active`, but
  never directly to `closed`.

  Returns `{:error, changeset}` with an `:invalid_transition`
  validation error if the transition is not permitted.
  """
  def status_changeset(auction, new_status) do
    allowed = Map.get(@transitions, auction.status, [])

    auction
    |> change(status: new_status)
    |> validate_inclusion(:status, @statuses)
    |> then(fn changeset ->
      if new_status in allowed do
        changeset
      else
        add_error(changeset, :status, "cannot transition from %{from} to %{to}",
          from: auction.status,
          to: new_status
        )
      end
    end)
  end
end
