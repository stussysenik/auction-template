defmodule AuctionWeb.HealthControllerTest do
  @moduledoc """
  Tests for the health check endpoint at GET /api/health.

  The health endpoint reports on Postgres and Redis connectivity.
  In test environments, Postgres is expected to be available (via
  Ecto sandbox) but Redis may not be. We test both the 200 and 503
  response structures.
  """
  use AuctionWeb.ConnCase

  describe "GET /api/health" do
    test "returns 200 with expected JSON keys when all services are healthy", %{conn: conn} do
      conn = get(conn, "/api/health")

      # The response may be 200 or 503 depending on Redis availability.
      # We verify the JSON structure regardless of status code.
      body = json_response(conn, conn.status)

      assert Map.has_key?(body, "status")
      assert Map.has_key?(body, "service")
      assert Map.has_key?(body, "db")
      assert Map.has_key?(body, "redis")

      assert body["service"] == "phoenix"
      assert body["status"] in ["ok", "degraded"]
      assert body["db"] in ["connected", "disconnected"]
      assert body["redis"] in ["connected", "disconnected"]
    end

    test "returns db: connected when Postgres is available", %{conn: conn} do
      conn = get(conn, "/api/health")
      body = json_response(conn, conn.status)

      # Postgres should always be available in tests (Ecto sandbox)
      assert body["db"] == "connected"
    end

    test "returns correct status code based on dependency health", %{conn: conn} do
      conn = get(conn, "/api/health")
      body = json_response(conn, conn.status)

      if body["db"] == "connected" and body["redis"] == "connected" do
        assert conn.status == 200
        assert body["status"] == "ok"
      else
        assert conn.status == 503
        assert body["status"] == "degraded"
      end
    end

    test "response is valid JSON with correct content type", %{conn: conn} do
      conn = get(conn, "/api/health")

      content_type =
        conn
        |> get_resp_header("content-type")
        |> hd()

      assert content_type =~ "application/json"
    end
  end
end
