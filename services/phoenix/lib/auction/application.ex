defmodule Auction.Application do
  # See https://hexdocs.pm/elixir/Application.html
  # for more information on OTP Applications
  @moduledoc false

  use Application

  @impl true
  def start(_type, _args) do
    # Initialise the ETS table used by the rate limiter before any channel
    # process can receive messages.
    Auction.Engine.RateLimiter.init()

    children = [
      AuctionWeb.Telemetry,
      Auction.Repo,
      {DNSCluster, query: Application.get_env(:auction, :dns_cluster_query) || :ignore},
      {Phoenix.PubSub, name: Auction.PubSub},
      # Redis connection for cross-service event publishing
      {Redix, {Application.get_env(:auction, :redis_url, "redis://localhost:6379"), [name: :redix]}},
      # Auction engine process registry — maps auction_id to GenServer pid
      Auction.Engine.Registry,
      # DynamicSupervisor for auction GenServer processes
      Auction.Engine.Supervisor,
      # Start to serve requests, typically the last entry
      AuctionWeb.Endpoint
    ]

    # See https://hexdocs.pm/elixir/Supervisor.html
    # for other strategies and supported options
    opts = [strategy: :one_for_one, name: Auction.Supervisor]
    Supervisor.start_link(children, opts)
  end

  # Tell Phoenix to update the endpoint configuration
  # whenever the application is updated.
  @impl true
  def config_change(changed, _new, removed) do
    AuctionWeb.Endpoint.config_change(changed, removed)
    :ok
  end
end
