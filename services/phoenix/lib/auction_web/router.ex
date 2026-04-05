defmodule AuctionWeb.Router do
  use AuctionWeb, :router

  pipeline :api do
    plug :accepts, ["json"]
  end

  # Health check — no auth, no pipeline overhead
  scope "/api", AuctionWeb do
    get "/health", HealthController, :index
  end

  scope "/api", AuctionWeb do
    pipe_through :api

    resources "/auctions", AuctionController, only: [:index, :show, :create]
    patch "/auctions/:id/status", AuctionController, :update_status
  end

  # Enable LiveDashboard in development
  if Application.compile_env(:auction, :dev_routes) do
    # If you want to use the LiveDashboard in production, you should put
    # it behind authentication and allow only admins to access it.
    # If your application does not have an admins-only section yet,
    # you can use Plug.BasicAuth to set up some basic authentication
    # as long as you are also using SSL (which you should anyway).
    import Phoenix.LiveDashboard.Router

    scope "/dev" do
      pipe_through [:fetch_session, :protect_from_forgery]

      live_dashboard "/dashboard", metrics: AuctionWeb.Telemetry
    end
  end
end
