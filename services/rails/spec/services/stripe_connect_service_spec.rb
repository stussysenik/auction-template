require "rails_helper"

RSpec.describe StripeConnectService do
  around do |example|
    ClimateControl.modify(AUTH_SECRET: "test-secret-key-for-specs") do
      example.run
    end
  end

  let(:artist_user) { User.create!(email: "artist@example.com", role: "artist") }

  let(:artist) do
    a = Artist.create!(
      name: "Connect Artist",
      nationality: "US",
      stripe_connect_status: "pending"
    )
    artist_user.update!(artist: a)
    a
  end

  describe ".create_account" do
    it "creates a Stripe Express account and updates the artist" do
      fake_account = double("Stripe::Account", id: "acct_new_123")

      expect(Stripe::Account).to receive(:create).with(
        hash_including(
          type: "express",
          country: "US",
          email: "artist@example.com",
          capabilities: {
            card_payments: { requested: true },
            transfers: { requested: true }
          }
        )
      ).and_return(fake_account)

      result = StripeConnectService.create_account(artist)

      expect(result).to eq(fake_account)
      artist.reload
      expect(artist.stripe_account_id).to eq("acct_new_123")
      expect(artist.stripe_connect_status).to eq("pending")
    end
  end

  describe ".create_account_link" do
    it "generates an onboarding link for the artist" do
      artist.update!(stripe_account_id: "acct_link_test")

      fake_link = double("Stripe::AccountLink", url: "https://connect.stripe.com/setup/e/...")

      expect(Stripe::AccountLink).to receive(:create).with(
        hash_including(
          account: "acct_link_test",
          type: "account_onboarding",
          return_url: "https://example.com/return",
          refresh_url: "https://example.com/refresh"
        )
      ).and_return(fake_link)

      result = StripeConnectService.create_account_link(
        artist,
        return_url: "https://example.com/return",
        refresh_url: "https://example.com/refresh"
      )

      expect(result.url).to eq("https://connect.stripe.com/setup/e/...")
    end
  end

  describe ".account_active?" do
    it "returns true when charges and payouts are enabled" do
      artist.update!(stripe_account_id: "acct_active_test")

      fake_account = double(
        "Stripe::Account",
        charges_enabled: true,
        payouts_enabled: true
      )
      expect(Stripe::Account).to receive(:retrieve).with("acct_active_test").and_return(fake_account)

      expect(StripeConnectService.account_active?(artist)).to be true
    end

    it "returns false when charges are not enabled" do
      artist.update!(stripe_account_id: "acct_inactive_test")

      fake_account = double(
        "Stripe::Account",
        charges_enabled: false,
        payouts_enabled: true
      )
      expect(Stripe::Account).to receive(:retrieve).with("acct_inactive_test").and_return(fake_account)

      expect(StripeConnectService.account_active?(artist)).to be false
    end

    it "returns false when the artist has no stripe_account_id" do
      artist.update_columns(stripe_account_id: nil)

      expect(StripeConnectService.account_active?(artist)).to be false
    end
  end
end
