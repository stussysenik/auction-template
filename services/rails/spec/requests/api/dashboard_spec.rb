require "rails_helper"

RSpec.describe "Api::Dashboard", type: :request do
  let(:artist) do
    Artist.create!(name: "Dashboard Artist", nationality: "US", stripe_connect_status: "active")
  end

  let(:artist_user) do
    User.create!(email: "artist@example.com", role: "artist", artist: artist)
  end

  let(:buyer) do
    User.create!(email: "buyer@example.com", role: "buyer")
  end

  describe "GET /api/dashboard" do
    it "returns dashboard data for the authenticated artist" do
      listed = Artwork.create!(
        title: "Listed Art", medium: "Oil", year: 2024,
        starting_price_cents: 50_000, status: "listed", auction_mode: "timed", artist: artist
      )
      Artwork.create!(
        title: "Draft Art", medium: "Ink", year: 2023,
        starting_price_cents: 10_000, status: "draft", artist: artist
      )

      Payment.create!(user: buyer, artwork: listed, amount_cents: 50_000, status: "completed")
      Payment.create!(user: buyer, artwork: listed, amount_cents: 30_000, status: "completed")
      Payment.create!(user: buyer, artwork: listed, amount_cents: 20_000, status: "pending")

      get "/api/dashboard", headers: auth_headers(artist_user)

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)

      expect(json["active_listings_count"]).to eq(1)
      expect(json["ongoing_auctions_count"]).to eq(1)
      expect(json["total_revenue_cents"]).to eq(80_000)
      expect(json["sales_history"].length).to eq(2)
      expect(json["pending_payouts"]).to eq([])
    end

    it "returns 401 without authentication" do
      get "/api/dashboard"
      expect(response).to have_http_status(:unauthorized)
    end

    it "returns 403 for buyers" do
      get "/api/dashboard", headers: auth_headers(buyer)
      expect(response).to have_http_status(:forbidden)
    end

    it "supports pagination for sales_history" do
      listed = Artwork.create!(
        title: "Listed", medium: "Oil", year: 2024,
        starting_price_cents: 1000, status: "listed", artist: artist
      )

      3.times do |i|
        Payment.create!(user: buyer, artwork: listed, amount_cents: 1000 * (i + 1), status: "completed")
      end

      get "/api/dashboard", params: { page: 1, per_page: 2 }, headers: auth_headers(artist_user)
      json = JSON.parse(response.body)

      expect(json["sales_history"].length).to eq(2)
      expect(json["sales_total"]).to eq(3)
      expect(json["sales_page"]).to eq(1)
      expect(json["sales_per_page"]).to eq(2)
    end
  end
end
