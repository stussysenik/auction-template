defmodule AuctionWeb.HealthController do
  @moduledoc """
  Health check endpoint for container orchestration and load balancers.

  Returns 200 when all dependencies (Postgres, Redis) are reachable,
  or 503 with a `"degraded"` status when any dependency is down.
  The Dockerfile HEALTHCHECK directive hits `GET /api/health`.
  """
  use AuctionWeb, :controller

  def index(conn, _params) do
    db_status = check_db()
    redis_status = check_redis()

    status = if db_status == "connected" and redis_status == "connected", do: 200, else: 503

    conn
    |> put_status(status)
    |> json(%{
      status: if(status == 200, do: "ok", else: "degraded"),
      service: "phoenix",
      db: db_status,
      redis: redis_status
    })
  end

  defp check_db do
    case Auction.Repo.query("SELECT 1") do
      {:ok, _} -> "connected"
      {:error, _} -> "disconnected"
    end
  end

  defp check_redis do
    case Redix.command(:redix, ["PING"]) do
      {:ok, "PONG"} -> "connected"
      _ -> "disconnected"
    end
  end
end
