defmodule AuctionWeb.CloseAuthorizationTest do
  @moduledoc """
  Tests for the close action authorization in AuctionChannel.

  Verifies role-based access control:
  - Buyers cannot close auctions
  - Artists can close their own auctions
  - Artists cannot close other artists' auctions
  - Admins can close any auction
  - Legacy token connections (no role) cannot close
  """
  use AuctionWeb.ChannelCase

  alias Auction.Repo
  alias Auction.Schemas
  alias Auction.Engine.Supervisor, as: EngineSupervisor

  @secret Application.compile_env!(:auction, :auth_secret)

  # ── Helpers ─────────────────────────────────────────────────────────

  defp create_auction(attrs \\ %{}) do
    unique = System.unique_integer([:positive])
    now = NaiveDateTime.utc_now() |> NaiveDateTime.truncate(:second)

    artist = Repo.insert!(%Schemas.Artist{
      id: unique,
      name: "Test Artist",
      nationality: "US",
      created_at: now,
      updated_at: now
    })

    artwork = Repo.insert!(%Schemas.Artwork{
      id: unique,
      artist_id: artist.id,
      title: "Test Artwork",
      medium: "oil",
      year: 2024,
      starting_price_cents: 1000,
      status: "listed",
      created_at: now,
      updated_at: now
    })

    defaults = %{
      artwork_id: artwork.id,
      artist_id: artist.id,
      mode: "open_bidding",
      status: "active",
      starting_price_cents: 1000,
      current_price_cents: 1000,
      currency: "USD",
      min_bid_increment_cents: 100,
      duration_minutes: 60,
      anti_snipe_seconds: 30,
      anti_snipe_extension_seconds: 120,
      inventory_count: 1
    }

    auction_attrs = Map.merge(defaults, attrs)

    auction =
      %Schemas.Auction{}
      |> Schemas.Auction.changeset(auction_attrs)
      |> Repo.insert!()

    {auction, artist}
  end

  defp sign_cookie(payload, secret \\ @secret) do
    json = Jason.encode!(payload)
    encoded_data = Base.encode64(json)
    digest = :crypto.mac(:hmac, :sha256, secret, encoded_data) |> Base.encode64()
    "#{encoded_data}--#{digest}"
  end

  defp future_exp, do: System.system_time(:second) + 3600

  defp connect_with_role(auction_id, user_id, role) do
    cookie = sign_cookie(%{user_id: user_id, role: role, exp: future_exp()})
    {:ok, socket} = connect(AuctionWeb.UserSocket, %{"session" => cookie})
    {:ok, _reply, socket} = subscribe_and_join(socket, "auction:#{auction_id}", %{})
    socket
  end

  defp connect_with_token(auction_id, user_id) do
    token = Phoenix.Token.sign(AuctionWeb.Endpoint, "user socket", user_id)
    {:ok, socket} = connect(AuctionWeb.UserSocket, %{"token" => token})
    {:ok, _reply, socket} = subscribe_and_join(socket, "auction:#{auction_id}", %{})
    socket
  end

  defp stop_engine(auction_id) do
    EngineSupervisor.stop_auction(auction_id)
  end

  # ── Close authorization tests ──────────────────────────────────────

  describe "close authorization" do
    test "buyer role cannot close an auction" do
      {auction, _artist} = create_auction()
      socket = connect_with_role(auction.id, 999, "buyer")

      ref = push(socket, "close", %{})
      assert_reply ref, :error, %{reason: reason}
      assert reason =~ "Only artists and admins"

      stop_engine(auction.id)
    end

    test "artist can close their own auction" do
      {auction, artist} = create_auction()
      socket = connect_with_role(auction.id, artist.id, "artist")

      ref = push(socket, "close", %{})
      assert_reply ref, :ok

      stop_engine(auction.id)
    end

    test "artist cannot close another artist's auction" do
      {auction, _artist} = create_auction()
      other_artist_id = System.unique_integer([:positive])
      socket = connect_with_role(auction.id, other_artist_id, "artist")

      ref = push(socket, "close", %{})
      assert_reply ref, :error, %{reason: reason}
      assert reason =~ "Not authorized"

      stop_engine(auction.id)
    end

    test "admin can close any auction" do
      {auction, _artist} = create_auction()
      admin_id = System.unique_integer([:positive])
      socket = connect_with_role(auction.id, admin_id, "admin")

      ref = push(socket, "close", %{})
      assert_reply ref, :ok

      stop_engine(auction.id)
    end

    test "legacy token connection (no role) cannot close" do
      {auction, _artist} = create_auction()
      socket = connect_with_token(auction.id, 42)

      ref = push(socket, "close", %{})
      assert_reply ref, :error, %{reason: reason}
      assert reason =~ "Only artists and admins"

      stop_engine(auction.id)
    end
  end
end
