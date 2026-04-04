defmodule AuctionWeb.UserSocket do
  @moduledoc """
  WebSocket transport for auction channels.

  Clients connect with a token that identifies the user. The token
  is verified on `connect/3` and the `user_id` is stored in socket
  assigns for use by all joined channels.

  ## Token format

  The token is generated server-side via:

      Phoenix.Token.sign(AuctionWeb.Endpoint, "user socket", user_id)

  And passed by the client in the connection params:

      let socket = new Socket("/socket", {params: {token: userToken}})
  """
  use Phoenix.Socket

  channel "auction:*", AuctionWeb.AuctionChannel

  @impl true
  def connect(%{"token" => token}, socket, _connect_info) do
    # Token is valid for 24 hours (86400 seconds)
    case Phoenix.Token.verify(AuctionWeb.Endpoint, "user socket", token, max_age: 86_400) do
      {:ok, user_id} ->
        {:ok, assign(socket, :user_id, user_id)}

      {:error, _reason} ->
        :error
    end
  end

  # Reject connections without a token
  def connect(_params, _socket, _connect_info), do: :error

  @impl true
  def id(socket), do: "user_socket:#{socket.assigns.user_id}"
end
