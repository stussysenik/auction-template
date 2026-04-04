require "rails_helper"

RSpec.describe CheckoutService do
  around do |example|
    ClimateControl.modify(AUTH_SECRET: "test-secret-key-for-specs") do
      example.run
    end
  end

  let(:artist) do
    Artist.create!(
      name: "Test Artist",
      nationality: "US",
      stripe_account_id: "acct_test_123",
      stripe_connect_status: "active"
    )
  end

  let(:user) { User.create!(email: "buyer@example.com", role: "buyer") }

  let(:artwork) do
    Artwork.create!(
      artist: artist,
      title: "Test Artwork",
      medium: "Oil on canvas",
      year: 2024,
      starting_price_cents: 10_000,
      status: "listed"
    )
  end

  describe ".create_payment_intent" do
    it "creates a Stripe PaymentIntent with manual capture and records a Payment" do
      fake_intent = double(
        "Stripe::PaymentIntent",
        id: "pi_test_abc123",
        client_secret: "pi_test_abc123_secret_xyz"
      )

      expect(Stripe::PaymentIntent).to receive(:create).with(
        hash_including(
          amount: 10_000,
          currency: "usd",
          capture_method: "manual",
          transfer_data: { destination: "acct_test_123" },
          metadata: hash_including(artwork_id: artwork.id, user_id: user.id)
        )
      ).and_return(fake_intent)

      result = CheckoutService.create_payment_intent(
        user: user,
        artwork: artwork,
        amount_cents: 10_000
      )

      expect(result).to eq(fake_intent)

      payment = Payment.last
      expect(payment.user).to eq(user)
      expect(payment.artwork).to eq(artwork)
      expect(payment.amount_cents).to eq(10_000)
      expect(payment.currency).to eq("usd")
      expect(payment.stripe_payment_intent_id).to eq("pi_test_abc123")
      expect(payment.status).to eq("authorized")
    end

    it "raises an error if the artist is not onboarded" do
      artist.update!(stripe_connect_status: "pending")

      expect {
        CheckoutService.create_payment_intent(
          user: user,
          artwork: artwork,
          amount_cents: 10_000
        )
      }.to raise_error(RuntimeError, "Artist not onboarded")
    end

    it "accepts a custom currency" do
      fake_intent = double("Stripe::PaymentIntent", id: "pi_test_eur")

      expect(Stripe::PaymentIntent).to receive(:create).with(
        hash_including(currency: "eur")
      ).and_return(fake_intent)

      CheckoutService.create_payment_intent(
        user: user,
        artwork: artwork,
        amount_cents: 5_000,
        currency: "eur"
      )

      expect(Payment.last.currency).to eq("eur")
    end
  end
end
