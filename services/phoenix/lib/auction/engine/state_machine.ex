defmodule Auction.Engine.StateMachine do
  @moduledoc """
  Pure-function state machine for auction lifecycle transitions.

  Defines the legal state graph and provides transition validation.
  No side effects — this module only answers "is this transition legal?"

  ## State graph

      draft -> scheduled   (artist publishes with future start)
      draft -> active      (artist publishes with immediate start)
      scheduled -> active  (server clock reaches start time)
      active -> closing    (timer expires, artist closes, or inventory depletes)
      closing -> closed    (settlement validation completes)
      closed -> settled    (payment confirmed)

  Every other transition returns `{:error, :invalid_transition, from, to}`.
  """

  @valid_transitions %{
    "draft" => ["scheduled", "active"],
    "scheduled" => ["active"],
    "active" => ["closing"],
    "closing" => ["closed"],
    "closed" => ["settled"]
  }

  @doc """
  Attempt a state transition.

  Returns `{:ok, target}` when the transition is legal,
  or `{:error, :invalid_transition, current, target}` when it is not.

  ## Examples

      iex> Auction.Engine.StateMachine.transition("draft", "active")
      {:ok, "active"}

      iex> Auction.Engine.StateMachine.transition("draft", "closed")
      {:error, :invalid_transition, "draft", "closed"}
  """
  @spec transition(String.t(), String.t()) ::
          {:ok, String.t()} | {:error, :invalid_transition, String.t(), String.t()}
  def transition(current, target) do
    if target in Map.get(@valid_transitions, current, []) do
      {:ok, target}
    else
      {:error, :invalid_transition, current, target}
    end
  end

  @doc """
  Returns the list of states reachable from `current`.

  ## Examples

      iex> Auction.Engine.StateMachine.valid_next_states("draft")
      ["scheduled", "active"]

      iex> Auction.Engine.StateMachine.valid_next_states("settled")
      []
  """
  @spec valid_next_states(String.t()) :: [String.t()]
  def valid_next_states(current) do
    Map.get(@valid_transitions, current, [])
  end
end
