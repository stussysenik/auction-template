require "rails_helper"

RSpec.describe EscrowService do
  around do |example|
    ClimateControl.modify(
      AUTH_SECRET: "test-secret-key-for-specs",
      PLATFORM_FEE_PCT: "10"
    ) do
      example.run
    end
  end

  let(:artist) do
    Artist.create!(
      name: "Escrow Artist",
      nationality: "US",
      stripe_account_id: "acct_escrow_123",
      stripe_connect_status: "active"
    )
  end

  let(:user) { User.create!(email: "escrow-buyer@example.com", role: "buyer") }

  let(:artwork) do
    Artwork.create!(
      artist: artist,
      title: "Escrow Artwork",
      medium: "Acrylic",
      year: 2024,
      starting_price_cents: 20_000,
      status: "listed"
    )
  end

  let(:payment) do
    Payment.create!(
      user: user,
      artwork: artwork,
      amount_cents: 20_000,
      currency: "usd",
      stripe_payment_intent_id: "pi_escrow_test",
      status: "authorized"
    )
  end

  describe ".capture" do
    it "captures an authorized payment" do
      expect(Stripe::PaymentIntent).to receive(:capture).with("pi_escrow_test")

      result = EscrowService.capture(payment)

      expect(result).to be true
      expect(payment.reload.status).to eq("captured")
    end

    it "returns false if payment is not authorized" do
      payment.update!(status: "captured")

      result = EscrowService.capture(payment)

      expect(result).to be false
    end
  end

  describe ".release_to_artist" do
    before { payment.update!(status: "captured") }

    it "transfers funds to the artist minus platform fee" do
      fake_transfer = double("Stripe::Transfer", id: "tr_test_123")

      expect(Stripe::Transfer).to receive(:create).with(
        hash_including(
          amount: 18_000,  # 20_000 - 10% fee
          currency: "usd",
          destination: "acct_escrow_123"
        )
      ).and_return(fake_transfer)

      result = EscrowService.release_to_artist(payment)

      expect(result).to be true
      payment.reload
      expect(payment.status).to eq("completed")
      expect(payment.platform_fee_cents).to eq(2_000)
      expect(payment.stripe_transfer_id).to eq("tr_test_123")
    end

    it "returns false if payment is not captured" do
      payment.update!(status: "authorized")

      result = EscrowService.release_to_artist(payment)

      expect(result).to be false
    end
  end

  describe ".cancel" do
    it "cancels an authorized payment" do
      expect(Stripe::PaymentIntent).to receive(:cancel).with("pi_escrow_test")

      result = EscrowService.cancel(payment)

      expect(result).to be true
      expect(payment.reload.status).to eq("disputed")
    end

    it "returns false if payment is not authorized" do
      payment.update!(status: "captured")

      result = EscrowService.cancel(payment)

      expect(result).to be false
    end
  end

  describe "full escrow flow: authorize -> capture -> release" do
    it "processes the complete lifecycle" do
      # Step 1: Capture
      expect(Stripe::PaymentIntent).to receive(:capture).with("pi_escrow_test")
      EscrowService.capture(payment)
      expect(payment.reload.status).to eq("captured")

      # Step 2: Release to artist
      fake_transfer = double("Stripe::Transfer", id: "tr_lifecycle")
      expect(Stripe::Transfer).to receive(:create).with(
        hash_including(amount: 18_000, destination: "acct_escrow_123")
      ).and_return(fake_transfer)

      EscrowService.release_to_artist(payment)
      payment.reload
      expect(payment.status).to eq("completed")
      expect(payment.platform_fee_cents).to eq(2_000)
      expect(payment.stripe_transfer_id).to eq("tr_lifecycle")
    end
  end

  describe "auto-release after 7 days" do
    it "captures and releases when payment is old enough" do
      # Age the payment past the auto-release window
      payment.update_column(:created_at, 8.days.ago)

      expect(Stripe::PaymentIntent).to receive(:capture).with("pi_escrow_test")

      fake_transfer = double("Stripe::Transfer", id: "tr_auto_release")
      expect(Stripe::Transfer).to receive(:create).with(
        hash_including(amount: 18_000)
      ).and_return(fake_transfer)

      AutoReleaseJob.perform_now(payment.id)

      payment.reload
      expect(payment.status).to eq("completed")
    end

    it "skips payments that are not yet old enough" do
      # Payment was just created (within the 7-day window)
      expect(Stripe::PaymentIntent).not_to receive(:capture)

      AutoReleaseJob.perform_now(payment.id)

      expect(payment.reload.status).to eq("authorized")
    end

    it "skips payments that are no longer authorized" do
      payment.update!(status: "captured")

      expect(Stripe::PaymentIntent).not_to receive(:capture)

      AutoReleaseJob.perform_now(payment.id)

      expect(payment.reload.status).to eq("captured")
    end
  end
end
