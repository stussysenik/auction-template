require "rails_helper"

RSpec.describe "Api::Artworks lifecycle", type: :request do
  around do |example|
    ClimateControl.modify(AUTH_SECRET: "test-secret-key-for-specs") do
      example.run
    end
  end

  # -------------------------------------------------------------------------
  # Shared setup
  # -------------------------------------------------------------------------
  let(:artist) do
    Artist.create!(name: "Lifecycle Artist", nationality: "US", stripe_connect_status: "pending")
  end

  let(:artist_user) do
    User.create!(email: "lifecycle_artist@example.com", role: "artist", artist: artist)
  end

  let(:other_artist) do
    Artist.create!(name: "Other Artist", nationality: "UK", stripe_connect_status: "pending")
  end

  let(:other_user) do
    User.create!(email: "other@example.com", role: "artist", artist: other_artist)
  end

  # A fully populated draft artwork — ready to publish once an image is attached
  let(:draft_artwork) do
    Artwork.create!(
      title: "Draft Piece",
      medium: "Oil on canvas",
      year: 2024,
      dimensions: "60x80cm",
      starting_price_cents: 75_000,
      auction_mode: "timed",
      status: "draft",
      artist: artist
    )
  end

  let(:listed_artwork) do
    Artwork.create!(
      title: "Listed Piece",
      medium: "Acrylic",
      year: 2023,
      dimensions: "40x50cm",
      starting_price_cents: 50_000,
      auction_mode: "open_bidding",
      status: "listed",
      artist: artist
    )
  end

  # Stub REDIS.publish so tests don't need a live Redis server
  before do
    redis_double = instance_double(Redis, publish: 1)
    stub_const("REDIS", redis_double)
  end

  # -------------------------------------------------------------------------
  # POST /api/artworks/:id/publish
  # -------------------------------------------------------------------------
  describe "POST /api/artworks/:id/publish" do
    context "happy path" do
      it "transitions a complete draft to listed and returns 200" do
        ArtworkImage.create!(artwork: draft_artwork, url: "https://cdn.example.com/img.jpg", position: 0)

        post "/api/artworks/#{draft_artwork.id}/publish", headers: auth_headers(artist_user)

        expect(response).to have_http_status(:ok)
        json = JSON.parse(response.body)
        expect(json["status"]).to eq("listed")
        expect(draft_artwork.reload.status).to eq("listed")
      end

      it "publishes an artwork:listed event to Redis" do
        ArtworkImage.create!(artwork: draft_artwork, url: "https://cdn.example.com/img.jpg", position: 0)

        expect(REDIS).to receive(:publish).with(
          "auction:events",
          include("artwork:listed")
        )

        post "/api/artworks/#{draft_artwork.id}/publish", headers: auth_headers(artist_user)
      end

      it "returns artwork images in the response" do
        ArtworkImage.create!(artwork: draft_artwork, url: "https://cdn.example.com/img.jpg", position: 0)

        post "/api/artworks/#{draft_artwork.id}/publish", headers: auth_headers(artist_user)

        json = JSON.parse(response.body)
        expect(json["artwork_images"].length).to eq(1)
      end
    end

    context "validation failure — no images" do
      it "returns 422 with an error about images" do
        # draft_artwork has no images attached
        post "/api/artworks/#{draft_artwork.id}/publish", headers: auth_headers(artist_user)

        expect(response).to have_http_status(:unprocessable_entity)
        json = JSON.parse(response.body)
        expect(json["errors"]).to include(match(/image/i))
      end

      it "does not change the artwork status" do
        post "/api/artworks/#{draft_artwork.id}/publish", headers: auth_headers(artist_user)

        expect(draft_artwork.reload.status).to eq("draft")
      end
    end

    context "validation failure — missing auction_mode" do
      let(:draft_no_mode) do
        Artwork.create!(
          title: "No Mode Draft",
          medium: "Watercolour",
          year: 2024,
          dimensions: "30x40cm",
          starting_price_cents: 10_000,
          auction_mode: nil,
          status: "draft",
          artist: artist
        )
      end

      it "returns 422 with an error about auction mode" do
        ArtworkImage.create!(artwork: draft_no_mode, url: "https://cdn.example.com/img.jpg", position: 0)

        post "/api/artworks/#{draft_no_mode.id}/publish", headers: auth_headers(artist_user)

        expect(response).to have_http_status(:unprocessable_entity)
        json = JSON.parse(response.body)
        expect(json["errors"]).to include(match(/auction mode/i))
      end
    end

    context "wrong status — artwork is already listed" do
      it "returns 422 with the correct message" do
        post "/api/artworks/#{listed_artwork.id}/publish", headers: auth_headers(artist_user)

        expect(response).to have_http_status(:unprocessable_entity)
        json = JSON.parse(response.body)
        expect(json["error"]).to eq("Only draft artworks can be published")
      end
    end

    context "authorization" do
      it "returns 403 when a non-owner tries to publish" do
        ArtworkImage.create!(artwork: draft_artwork, url: "https://cdn.example.com/img.jpg", position: 0)

        post "/api/artworks/#{draft_artwork.id}/publish", headers: auth_headers(other_user)

        expect(response).to have_http_status(:forbidden)
      end

      it "returns 401 when unauthenticated" do
        post "/api/artworks/#{draft_artwork.id}/publish"

        expect(response).to have_http_status(:unauthorized)
      end
    end
  end

  # -------------------------------------------------------------------------
  # POST /api/artworks/:id/archive
  # -------------------------------------------------------------------------
  describe "POST /api/artworks/:id/archive" do
    context "happy path" do
      it "transitions a listed artwork to archived and returns 200" do
        post "/api/artworks/#{listed_artwork.id}/archive", headers: auth_headers(artist_user)

        expect(response).to have_http_status(:ok)
        json = JSON.parse(response.body)
        expect(json["status"]).to eq("archived")
        expect(listed_artwork.reload.status).to eq("archived")
      end

      it "returns artwork images in the response" do
        ArtworkImage.create!(artwork: listed_artwork, url: "https://cdn.example.com/img2.jpg", position: 0)

        post "/api/artworks/#{listed_artwork.id}/archive", headers: auth_headers(artist_user)

        json = JSON.parse(response.body)
        expect(json["artwork_images"].length).to eq(1)
      end
    end

    context "wrong status — artwork is a draft" do
      it "returns 422 with the correct message" do
        post "/api/artworks/#{draft_artwork.id}/archive", headers: auth_headers(artist_user)

        expect(response).to have_http_status(:unprocessable_entity)
        json = JSON.parse(response.body)
        expect(json["error"]).to eq("Only listed artworks can be archived")
      end
    end

    context "authorization" do
      it "returns 403 when a non-owner tries to archive" do
        post "/api/artworks/#{listed_artwork.id}/archive", headers: auth_headers(other_user)

        expect(response).to have_http_status(:forbidden)
      end

      it "returns 401 when unauthenticated" do
        post "/api/artworks/#{listed_artwork.id}/archive"

        expect(response).to have_http_status(:unauthorized)
      end
    end
  end

  # -------------------------------------------------------------------------
  # GET /api/artworks?artist_id=X  (artist-scoped index)
  # -------------------------------------------------------------------------
  describe "GET /api/artworks?artist_id=:id (artist-scoped index)" do
    let!(:draft)    { Artwork.create!(title: "Owner Draft",    medium: "Ink", year: 2024, starting_price_cents: 1_000, status: "draft",    artist: artist) }
    let!(:listed)   { Artwork.create!(title: "Owner Listed",   medium: "Ink", year: 2024, starting_price_cents: 2_000, status: "listed",   artist: artist) }
    let!(:sold)     { Artwork.create!(title: "Owner Sold",     medium: "Ink", year: 2024, starting_price_cents: 3_000, status: "sold",     artist: artist) }
    let!(:archived) { Artwork.create!(title: "Owner Archived", medium: "Ink", year: 2024, starting_price_cents: 4_000, status: "archived", artist: artist) }

    context "authenticated owner" do
      it "returns artworks in all statuses" do
        get "/api/artworks", params: { artist_id: artist.id }, headers: auth_headers(artist_user)

        expect(response).to have_http_status(:ok)
        json = JSON.parse(response.body)
        titles = json.map { |a| a["title"] }

        expect(titles).to include("Owner Draft", "Owner Listed", "Owner Sold", "Owner Archived")
      end

      it "does not return artworks from other artists" do
        other_artwork = Artwork.create!(
          title: "Intruder Art", medium: "Oil", year: 2023,
          starting_price_cents: 5_000, status: "listed", artist: other_artist
        )

        get "/api/artworks", params: { artist_id: artist.id }, headers: auth_headers(artist_user)

        json = JSON.parse(response.body)
        ids = json.map { |a| a["id"] }
        expect(ids).not_to include(other_artwork.id)
      end
    end

    context "unauthenticated public visitor" do
      it "returns only listed artworks" do
        get "/api/artworks", params: { artist_id: artist.id }

        expect(response).to have_http_status(:ok)
        json = JSON.parse(response.body)
        statuses = json.map { |a| a["status"] }.uniq

        expect(statuses).to eq(["listed"])
      end

      it "does not expose draft, sold, or archived artworks" do
        get "/api/artworks", params: { artist_id: artist.id }

        json = JSON.parse(response.body)
        titles = json.map { |a| a["title"] }

        expect(titles).not_to include("Owner Draft", "Owner Sold", "Owner Archived")
      end
    end

    context "authenticated non-owner (different artist)" do
      it "returns only listed artworks" do
        get "/api/artworks", params: { artist_id: artist.id }, headers: auth_headers(other_user)

        expect(response).to have_http_status(:ok)
        json = JSON.parse(response.body)
        statuses = json.map { |a| a["status"] }.uniq

        expect(statuses).to eq(["listed"])
      end

      it "does not expose draft, sold, or archived artworks" do
        get "/api/artworks", params: { artist_id: artist.id }, headers: auth_headers(other_user)

        json = JSON.parse(response.body)
        titles = json.map { |a| a["title"] }

        expect(titles).not_to include("Owner Draft", "Owner Sold", "Owner Archived")
      end
    end
  end
end
