require "rails_helper"

RSpec.describe Payment, type: :model do
  let(:artist) do
    Artist.create!(name: "Test Artist", nationality: "US", stripe_connect_status: "pending")
  end

  let(:user) do
    User.create!(email: "buyer@example.com", role: "buyer")
  end

  let(:artwork) do
    Artwork.create!(
      title: "Test Art", medium: "Oil", year: 2024,
      starting_price_cents: 1000, status: "listed", artist: artist
    )
  end

  def build_payment(overrides = {})
    attrs = {
      user: user,
      artwork: artwork,
      amount_cents: 50_000,
      status: "pending"
    }.merge(overrides)
    Payment.new(attrs)
  end

  describe "validations" do
    it "is valid with required attributes" do
      expect(build_payment).to be_valid
    end

    it "requires amount_cents" do
      payment = build_payment(amount_cents: nil)
      expect(payment).not_to be_valid
    end

    it "rejects amount_cents of 0" do
      payment = build_payment(amount_cents: 0)
      expect(payment).not_to be_valid
    end

    it "rejects negative amount_cents" do
      payment = build_payment(amount_cents: -100)
      expect(payment).not_to be_valid
    end

    it "validates status inclusion" do
      payment = build_payment(status: "bogus")
      expect(payment).not_to be_valid
    end

    %w[pending authorized captured disputed payout_failed completed].each do |valid_status|
      it "accepts status '#{valid_status}'" do
        payment = build_payment(status: valid_status)
        expect(payment).to be_valid
      end
    end
  end

  describe "scopes" do
    before do
      Payment.create!(user: user, artwork: artwork, amount_cents: 1000, status: "completed")
      Payment.create!(user: user, artwork: artwork, amount_cents: 2000, status: "pending")
      Payment.create!(user: user, artwork: artwork, amount_cents: 3000, status: "completed")
    end

    it ".completed returns only completed payments" do
      expect(Payment.completed.count).to eq(2)
    end

    it ".for_artist filters by artist via artwork join" do
      other_artist = Artist.create!(name: "Other", nationality: "UK", stripe_connect_status: "pending")
      other_artwork = Artwork.create!(title: "Other", medium: "Oil", year: 2024, starting_price_cents: 500, status: "listed", artist: other_artist)
      Payment.create!(user: user, artwork: other_artwork, amount_cents: 500, status: "completed")

      expect(Payment.for_artist(artist.id).count).to eq(3)
      expect(Payment.for_artist(other_artist.id).count).to eq(1)
    end
  end
end
