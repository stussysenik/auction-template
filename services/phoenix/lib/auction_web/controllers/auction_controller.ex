defmodule AuctionWeb.AuctionController do
  @moduledoc """
  REST API controller for auction CRUD and status management.

  ## Endpoints

  - `GET  /api/auctions`           — list all auctions (filterable)
  - `GET  /api/auctions/:id`       — get auction details
  - `POST /api/auctions`           — create a new auction (artist only)
  - `PATCH /api/auctions/:id/status` — transition auction status

  Authentication and authorization are expected to be handled by
  upstream plugs. This controller assumes `conn.assigns.current_user`
  is set when needed.
  """
  use AuctionWeb, :controller

  alias Auction.Repo
  alias Auction.Schemas
  alias Auction.Engine.{Server, Supervisor}

  import Ecto.Query

  action_fallback AuctionWeb.FallbackController

  @doc "GET /api/auctions — list auctions with optional status/mode filters."
  def index(conn, params) do
    query =
      from(a in Schemas.Auction, order_by: [desc: a.inserted_at])
      |> maybe_filter_status(params)
      |> maybe_filter_mode(params)

    auctions = Repo.all(query)
    render(conn, :index, auctions: auctions)
  end

  @doc "GET /api/auctions/:id — get a single auction with bid count."
  def show(conn, %{"id" => id}) do
    case Repo.get(Schemas.Auction, id) do
      nil ->
        conn
        |> put_status(:not_found)
        |> json(%{error: "Auction not found"})

      auction ->
        auction = Repo.preload(auction, [:bids])
        render(conn, :show, auction: auction)
    end
  end

  @doc "POST /api/auctions — create a new auction."
  def create(conn, %{"auction" => auction_params}) do
    changeset = Schemas.Auction.changeset(%Schemas.Auction{}, auction_params)

    case Repo.insert(changeset) do
      {:ok, auction} ->
        conn
        |> put_status(:created)
        |> render(:show, auction: auction)

      {:error, changeset} ->
        conn
        |> put_status(:unprocessable_entity)
        |> json(%{errors: format_changeset_errors(changeset)})
    end
  end

  @doc """
  PATCH /api/auctions/:id/status — transition auction status.

  Expects `%{"status" => "active"}` etc. If the auction engine process
  is running, delegates to the GenServer. Otherwise, performs a direct
  DB update with schema-level transition validation.
  """
  def update_status(conn, %{"id" => id, "status" => new_status}) do
    case Repo.get(Schemas.Auction, id) do
      nil ->
        conn
        |> put_status(:not_found)
        |> json(%{error: "Auction not found"})

      auction ->
        # Try via the engine process first (if running)
        case try_engine_transition(auction.id, new_status) do
          {:ok, public_state} ->
            json(conn, %{data: public_state})

          {:error, :not_running} ->
            # Engine not running — apply directly to DB
            apply_db_transition(conn, auction, new_status)

          {:error, :invalid_transition} ->
            conn
            |> put_status(:unprocessable_entity)
            |> json(%{error: "Invalid status transition from #{auction.status} to #{new_status}"})
        end
    end
  end

  # ── Private helpers ─────────────────────────────────────────────────

  defp try_engine_transition(auction_id, new_status) do
    # Start the engine if not running, then transition
    case Supervisor.start_auction(auction_id) do
      {:ok, _pid} ->
        Server.transition(auction_id, new_status)

      {:error, {:already_started, _pid}} ->
        Server.transition(auction_id, new_status)

      {:error, _reason} ->
        {:error, :not_running}
    end
  end

  defp apply_db_transition(conn, auction, new_status) do
    changeset = Schemas.Auction.status_changeset(auction, new_status)

    case Repo.update(changeset) do
      {:ok, updated} ->
        # Broadcast the status change even without engine process
        Phoenix.PubSub.broadcast(
          Auction.PubSub,
          "auction:#{updated.id}",
          {"status:changed", %{status: updated.status}}
        )

        render(conn, :show, auction: updated)

      {:error, changeset} ->
        conn
        |> put_status(:unprocessable_entity)
        |> json(%{errors: format_changeset_errors(changeset)})
    end
  end

  defp maybe_filter_status(query, %{"status" => status}) when is_binary(status) do
    from a in query, where: a.status == ^status
  end

  defp maybe_filter_status(query, _params), do: query

  defp maybe_filter_mode(query, %{"mode" => mode}) when is_binary(mode) do
    from a in query, where: a.mode == ^mode
  end

  defp maybe_filter_mode(query, _params), do: query

  defp format_changeset_errors(changeset) do
    Ecto.Changeset.traverse_errors(changeset, fn {msg, opts} ->
      Regex.replace(~r"%{(\w+)}", msg, fn _, key ->
        opts |> Keyword.get(String.to_existing_atom(key), key) |> to_string()
      end)
    end)
  end
end
