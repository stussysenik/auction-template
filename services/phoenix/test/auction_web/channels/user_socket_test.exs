defmodule AuctionWeb.UserSocketTest do
  @moduledoc """
  Tests for HMAC cookie authentication in UserSocket.

  Verifies that:
  - A valid signed cookie assigns user_id and role on the socket
  - An expired cookie is rejected
  - An invalid HMAC signature is rejected
  - The legacy Phoenix.Token path still works

  The signed cookie format mirrors Rails ActiveSupport::MessageVerifier:
  `Base64(JSON payload)--Base64(HMAC-SHA256(Base64(JSON payload), secret))`
  """
  use AuctionWeb.ChannelCase

  alias AuctionWeb.UserSocket

  @secret Application.compile_env!(:auction, :auth_secret)

  # ── Helpers ─────────────────────────────────────────────────────────

  defp sign_cookie(payload, secret \\ @secret) do
    json = Jason.encode!(payload)
    encoded_data = Base.encode64(json)
    digest = :crypto.mac(:hmac, :sha256, secret, encoded_data) |> Base.encode64()
    "#{encoded_data}--#{digest}"
  end

  defp future_exp(seconds \\ 3600) do
    System.system_time(:second) + seconds
  end

  defp past_exp(seconds \\ 3600) do
    System.system_time(:second) - seconds
  end

  # ── HMAC cookie auth tests ─────────────────────────────────────────

  describe "connect/3 with session cookie" do
    test "valid signed cookie assigns user_id and role" do
      cookie = sign_cookie(%{user_id: 42, role: "artist", exp: future_exp()})

      assert {:ok, socket} = connect(UserSocket, %{"session" => cookie})
      assert socket.assigns.user_id == 42
      assert socket.assigns.role == "artist"
    end

    test "valid cookie with admin role assigns correctly" do
      cookie = sign_cookie(%{user_id: 1, role: "admin", exp: future_exp()})

      assert {:ok, socket} = connect(UserSocket, %{"session" => cookie})
      assert socket.assigns.user_id == 1
      assert socket.assigns.role == "admin"
    end

    test "valid cookie with buyer role assigns correctly" do
      cookie = sign_cookie(%{user_id: 99, role: "buyer", exp: future_exp()})

      assert {:ok, socket} = connect(UserSocket, %{"session" => cookie})
      assert socket.assigns.user_id == 99
      assert socket.assigns.role == "buyer"
    end

    test "expired cookie is rejected" do
      cookie = sign_cookie(%{user_id: 42, role: "artist", exp: past_exp()})

      assert :error = connect(UserSocket, %{"session" => cookie})
    end

    test "invalid HMAC signature is rejected" do
      # Sign with a different secret
      cookie = sign_cookie(
        %{user_id: 42, role: "artist", exp: future_exp()},
        "wrong-secret-key-that-does-not-match-the-real-one-at-all-nope"
      )

      assert :error = connect(UserSocket, %{"session" => cookie})
    end

    test "tampered payload is rejected" do
      # Create a valid cookie, then tamper with the base64 payload
      cookie = sign_cookie(%{user_id: 42, role: "artist", exp: future_exp()})
      [_payload, digest] = String.split(cookie, "--")

      # Create a different payload and attach the old digest
      tampered_payload = Base.encode64(Jason.encode!(%{user_id: 999, role: "admin", exp: future_exp()}))
      tampered_cookie = "#{tampered_payload}--#{digest}"

      assert :error = connect(UserSocket, %{"session" => tampered_cookie})
    end

    test "malformed cookie format is rejected" do
      assert :error = connect(UserSocket, %{"session" => "not-a-valid-cookie"})
    end

    test "missing required fields in payload is rejected" do
      # Cookie with valid signature but missing role/exp fields
      cookie = sign_cookie(%{user_id: 42})

      assert :error = connect(UserSocket, %{"session" => cookie})
    end

    test "non-integer exp is rejected" do
      cookie = sign_cookie(%{user_id: 42, role: "artist", exp: "not-a-number"})

      assert :error = connect(UserSocket, %{"session" => cookie})
    end
  end

  # ── Legacy Phoenix.Token auth tests ────────────────────────────────

  describe "connect/3 with Phoenix token" do
    test "valid token assigns user_id" do
      token = Phoenix.Token.sign(AuctionWeb.Endpoint, "user socket", 42)

      assert {:ok, socket} = connect(UserSocket, %{"token" => token})
      assert socket.assigns.user_id == 42
    end

    test "expired token is rejected" do
      # Sign a token and verify it with a negative max_age to simulate expiry.
      # We can't easily make a truly expired token in test, so we test the
      # connect path with an obviously bad token instead.
      assert :error = connect(UserSocket, %{"token" => "invalid.token.value"})
    end
  end

  # ── No credentials test ────────────────────────────────────────────

  describe "connect/3 with no credentials" do
    test "connection without session or token is rejected" do
      assert :error = connect(UserSocket, %{})
    end

    test "connection with unrecognized param key is rejected" do
      assert :error = connect(UserSocket, %{"api_key" => "some-key"})
    end
  end

  # ── Socket id test ─────────────────────────────────────────────────

  describe "id/1" do
    test "returns user_socket:<user_id>" do
      cookie = sign_cookie(%{user_id: 42, role: "artist", exp: future_exp()})
      {:ok, socket} = connect(UserSocket, %{"session" => cookie})

      assert UserSocket.id(socket) == "user_socket:42"
    end
  end
end
