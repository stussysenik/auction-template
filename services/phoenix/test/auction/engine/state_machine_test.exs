defmodule Auction.Engine.StateMachineTest do
  use ExUnit.Case, async: true

  alias Auction.Engine.StateMachine

  describe "transition/2" do
    test "draft -> scheduled is valid" do
      assert {:ok, "scheduled"} = StateMachine.transition("draft", "scheduled")
    end

    test "draft -> active is valid" do
      assert {:ok, "active"} = StateMachine.transition("draft", "active")
    end

    test "scheduled -> active is valid" do
      assert {:ok, "active"} = StateMachine.transition("scheduled", "active")
    end

    test "active -> closing is valid" do
      assert {:ok, "closing"} = StateMachine.transition("active", "closing")
    end

    test "closing -> closed is valid" do
      assert {:ok, "closed"} = StateMachine.transition("closing", "closed")
    end

    test "closed -> settled is valid" do
      assert {:ok, "settled"} = StateMachine.transition("closed", "settled")
    end

    test "draft -> closed is invalid" do
      assert {:error, :invalid_transition, "draft", "closed"} =
               StateMachine.transition("draft", "closed")
    end

    test "active -> draft is invalid (no going back)" do
      assert {:error, :invalid_transition, "active", "draft"} =
               StateMachine.transition("active", "draft")
    end

    test "settled -> active is invalid (terminal state)" do
      assert {:error, :invalid_transition, "settled", "active"} =
               StateMachine.transition("settled", "active")
    end

    test "scheduled -> closing is invalid (must go through active)" do
      assert {:error, :invalid_transition, "scheduled", "closing"} =
               StateMachine.transition("scheduled", "closing")
    end

    test "closing -> active is invalid (no going back)" do
      assert {:error, :invalid_transition, "closing", "active"} =
               StateMachine.transition("closing", "active")
    end

    test "unknown state returns error" do
      assert {:error, :invalid_transition, "bogus", "active"} =
               StateMachine.transition("bogus", "active")
    end
  end

  describe "valid_next_states/1" do
    test "draft can go to scheduled or active" do
      assert StateMachine.valid_next_states("draft") == ["scheduled", "active"]
    end

    test "scheduled can only go to active" do
      assert StateMachine.valid_next_states("scheduled") == ["active"]
    end

    test "active can only go to closing" do
      assert StateMachine.valid_next_states("active") == ["closing"]
    end

    test "closing can only go to closed" do
      assert StateMachine.valid_next_states("closing") == ["closed"]
    end

    test "closed can only go to settled" do
      assert StateMachine.valid_next_states("closed") == ["settled"]
    end

    test "settled has no next states" do
      assert StateMachine.valid_next_states("settled") == []
    end

    test "unknown state has no next states" do
      assert StateMachine.valid_next_states("nonexistent") == []
    end
  end
end
