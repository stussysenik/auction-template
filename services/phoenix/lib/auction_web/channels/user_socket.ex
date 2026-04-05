defmodule AuctionWeb.UserSocket do
  @moduledoc """
  WebSocket transport for auction channels.

  Supports two authentication strategies:

  1. **Session cookie** (primary) — HMAC-SHA256 signed cookie set by the
     Rails SessionService. Format matches ActiveSupport::MessageVerifier:
     `Base64(payload)--Base64(HMAC-SHA256(payload, secret))`.
     The payload JSON contains `user_id`, `role`, and `exp`.

  2. **Phoenix token** (fallback) — Generated server-side via
     `Phoenix.Token.sign(AuctionWeb.Endpoint, "user socket", user_id)`.
     Does not carry a role, so `role` defaults to `nil`.

  ## Connection params

      // Cookie-based (preferred)
      let socket = new Socket("/socket", {params: {session: signedCookie}})

      // Token-based (legacy)
      let socket = new Socket("/socket", {params: {token: userToken}})
  """
  use Phoenix.Socket

  channel "auction:*", AuctionWeb.AuctionChannel

  # ── connect: session cookie (Rails HMAC) ──────────────────────────

  @impl true
  def connect(%{"session" => signed_cookie}, socket, _connect_info) do
    case verify_session_token(signed_cookie) do
      {:ok, %{user_id: user_id, role: role}} ->
        {:ok, socket |> assign(:user_id, user_id) |> assign(:role, role)}

      {:error, _reason} ->
        :error
    end
  end

  # ── connect: Phoenix.Token (legacy fallback) ──────────────────────

  def connect(%{"token" => token}, socket, _connect_info) do
    # Token is valid for 24 hours (86 400 seconds).
    # Legacy path — no role information available.
    case Phoenix.Token.verify(AuctionWeb.Endpoint, "user socket", token, max_age: 86_400) do
      {:ok, user_id} ->
        {:ok, assign(socket, :user_id, user_id)}

      {:error, _reason} ->
        :error
    end
  end

  # Reject connections without recognised credentials
  def connect(_params, _socket, _connect_info), do: :error

  @impl true
  def id(socket), do: "user_socket:#{socket.assigns.user_id}"

  # ── Private: Rails ActiveSupport::MessageVerifier token verify ────
  #
  # The signed token format is:
  #   Base64(JSON payload) -- Base64(HMAC-SHA256(Base64(JSON payload), secret))
  #
  # Steps:
  # 1. Split on "--" to get [encoded_data, encoded_digest]
  # 2. Recompute HMAC-SHA256 of encoded_data using the shared secret
  # 3. Constant-time compare the recomputed digest with the provided one
  # 4. Base64-decode the payload and JSON-parse it
  # 5. Check expiry (exp > now)

  defp verify_session_token(signed_token) do
    secret = Application.fetch_env!(:auction, :auth_secret)

    case String.split(signed_token, "--") do
      [encoded_data, encoded_digest] ->
        # Recompute the expected HMAC digest over the raw Base64 message
        expected_digest =
          :crypto.mac(:hmac, :sha256, secret, encoded_data)
          |> Base.encode64()

        if Plug.Crypto.secure_compare(encoded_digest, expected_digest) do
          decode_payload(encoded_data)
        else
          {:error, :invalid_signature}
        end

      _ ->
        {:error, :invalid_format}
    end
  end

  defp decode_payload(encoded_data) do
    with {:ok, json} <- Base.decode64(encoded_data),
         {:ok, payload} <- Jason.decode(json) do
      extract_claims(payload)
    else
      _ -> {:error, :decode_error}
    end
  end

  defp extract_claims(%{"user_id" => user_id, "role" => role, "exp" => exp})
       when is_integer(exp) do
    if exp > System.system_time(:second) do
      {:ok, %{user_id: user_id, role: role}}
    else
      {:error, :expired}
    end
  end

  defp extract_claims(_), do: {:error, :invalid_payload}
end
