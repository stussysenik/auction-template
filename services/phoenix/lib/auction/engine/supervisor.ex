defmodule Auction.Engine.Supervisor do
  @moduledoc """
  DynamicSupervisor that manages auction GenServer processes.

  Each auction gets its own `Auction.Engine.Server` process, started
  on demand when a user joins the auction channel or an API call
  targets an auction that is not yet running.

  ## Starting an auction process

      Auction.Engine.Supervisor.start_auction(42)

  This is idempotent — if the process is already running, it returns
  `{:error, {:already_started, pid}}`.
  """
  use DynamicSupervisor

  def start_link(init_arg) do
    DynamicSupervisor.start_link(__MODULE__, init_arg, name: __MODULE__)
  end

  @impl true
  def init(_init_arg) do
    DynamicSupervisor.init(strategy: :one_for_one)
  end

  @doc """
  Start an auction GenServer under this supervisor.

  Returns `{:ok, pid}` on success or `{:error, {:already_started, pid}}`
  if the auction process is already running.
  """
  @spec start_auction(integer()) :: DynamicSupervisor.on_start_child()
  def start_auction(auction_id) do
    DynamicSupervisor.start_child(__MODULE__, {Auction.Engine.Server, auction_id})
  end

  @doc """
  Stop an auction GenServer gracefully.
  """
  @spec stop_auction(integer()) :: :ok | {:error, :not_found}
  def stop_auction(auction_id) do
    case Registry.lookup(Auction.Engine.Registry, auction_id) do
      [{pid, _}] ->
        DynamicSupervisor.terminate_child(__MODULE__, pid)

      [] ->
        {:error, :not_found}
    end
  end
end
