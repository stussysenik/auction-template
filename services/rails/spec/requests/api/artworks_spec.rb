require "rails_helper"

RSpec.describe "Api::Artworks", type: :request do
  let(:artist) do
    Artist.create!(name: "Test Artist", nationality: "US", stripe_connect_status: "pending")
  end

  let(:artist_user) do
    User.create!(email: "artist@example.com", role: "artist", artist: artist)
  end

  let(:buyer) do
    User.create!(email: "buyer@example.com", role: "buyer")
  end

  let(:admin_user) do
    User.create!(email: "admin@example.com", role: "admin")
  end

  let!(:artwork) do
    Artwork.create!(
      title: "Mountain Sunset", medium: "Oil on canvas", year: 2023,
      starting_price_cents: 50_000, status: "listed", artist: artist
    )
  end

  let(:valid_artwork_params) do
    {
      artwork: {
        title: "New Artwork",
        medium: "Acrylic on canvas",
        year: 2024,
        starting_price_cents: 25_000,
        status: "draft",
        description: "A bold abstract piece"
      }
    }
  end

  describe "GET /api/artworks" do
    it "returns all artworks" do
      get "/api/artworks"
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json.length).to eq(1)
      expect(json.first["title"]).to eq("Mountain Sunset")
    end

    it "does not require authentication" do
      get "/api/artworks"
      expect(response).to have_http_status(:ok)
    end

    it "filters by status" do
      Artwork.create!(title: "Draft Art", medium: "Ink", year: 2023, starting_price_cents: 1000, status: "draft", artist: artist)

      get "/api/artworks", params: { status: "listed" }
      json = JSON.parse(response.body)
      expect(json.length).to eq(1)
      expect(json.first["status"]).to eq("listed")
    end

    it "filters by medium" do
      Artwork.create!(title: "Ink Art", medium: "Ink wash", year: 2023, starting_price_cents: 1000, status: "listed", artist: artist)

      get "/api/artworks", params: { medium: "Ink wash" }
      json = JSON.parse(response.body)
      expect(json.length).to eq(1)
      expect(json.first["medium"]).to eq("Ink wash")
    end

    it "filters by artist_id" do
      other_artist = Artist.create!(name: "Other", nationality: "UK", stripe_connect_status: "pending")
      Artwork.create!(title: "Other Art", medium: "Oil", year: 2023, starting_price_cents: 1000, status: "listed", artist: other_artist)

      get "/api/artworks", params: { artist_id: artist.id }
      json = JSON.parse(response.body)
      expect(json.length).to eq(1)
      expect(json.first["title"]).to eq("Mountain Sunset")
    end

    it "filters by year range" do
      Artwork.create!(title: "Old Art", medium: "Tempera", year: 1800, starting_price_cents: 1000, status: "listed", artist: artist)

      get "/api/artworks", params: { year_from: 2000, year_to: 2024 }
      json = JSON.parse(response.body)
      expect(json.length).to eq(1)
      expect(json.first["title"]).to eq("Mountain Sunset")
    end

    it "includes artwork images in the response" do
      ArtworkImage.create!(artwork: artwork, url: "https://example.com/img.jpg", position: 0)

      get "/api/artworks"
      json = JSON.parse(response.body)
      expect(json.first["artwork_images"].length).to eq(1)
    end
  end

  describe "GET /api/artworks/:id" do
    it "returns the artwork with images, colors, and artist" do
      ArtworkImage.create!(artwork: artwork, url: "https://example.com/img.jpg", position: 0)
      ArtworkColor.create!(
        artwork: artwork, hex: "#FF5733", lab_l: 50, lab_a: 60, lab_b: 40,
        coverage_pct: 25, sort_order: 1
      )

      get "/api/artworks/#{artwork.id}"
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["title"]).to eq("Mountain Sunset")
      expect(json["artwork_images"].length).to eq(1)
      expect(json["artwork_colors"].length).to eq(1)
      expect(json["artist"]["name"]).to eq("Test Artist")
    end

    it "returns 404 for non-existent artwork" do
      get "/api/artworks/999999"
      expect(response).to have_http_status(:not_found)
    end
  end

  describe "POST /api/artworks" do
    it "creates an artwork for the authenticated artist" do
      post "/api/artworks", params: valid_artwork_params, headers: auth_headers(artist_user)

      expect(response).to have_http_status(:created)
      json = JSON.parse(response.body)
      expect(json["title"]).to eq("New Artwork")
      expect(json["artist_id"]).to eq(artist.id)
    end

    it "creates an artwork with nested images" do
      params = valid_artwork_params.deep_merge(
        artwork: {
          images: [
            { url: "https://example.com/a.jpg", position: 0 },
            { url: "https://example.com/b.jpg", position: 1 }
          ]
        }
      )

      post "/api/artworks", params: params, headers: auth_headers(artist_user)
      expect(response).to have_http_status(:created)
      json = JSON.parse(response.body)
      expect(json["artwork_images"].length).to eq(2)
    end

    it "returns 401 without authentication" do
      post "/api/artworks", params: valid_artwork_params
      expect(response).to have_http_status(:unauthorized)
    end

    it "returns 403 for buyers" do
      post "/api/artworks", params: valid_artwork_params, headers: auth_headers(buyer)
      expect(response).to have_http_status(:forbidden)
    end

    it "returns 422 for an artist user without an artist profile" do
      orphan_artist_user = User.create!(email: "orphan@example.com", role: "artist", artist: nil)

      post "/api/artworks", params: valid_artwork_params, headers: auth_headers(orphan_artist_user)
      expect(response).to have_http_status(:unprocessable_entity)
      json = JSON.parse(response.body)
      expect(json["error"]).to include("artist profile")
    end

    it "returns 422 with invalid params" do
      post "/api/artworks",
           params: { artwork: { title: "", medium: "Oil", year: 2024, starting_price_cents: 100, status: "draft" } },
           headers: auth_headers(artist_user)

      expect(response).to have_http_status(:unprocessable_entity)
      json = JSON.parse(response.body)
      expect(json["errors"]).to be_present
    end
  end

  describe "PATCH /api/artworks/:id" do
    it "allows the owning artist to update" do
      patch "/api/artworks/#{artwork.id}",
            params: { artwork: { title: "Updated Title" } },
            headers: auth_headers(artist_user)

      expect(response).to have_http_status(:ok)
      expect(JSON.parse(response.body)["title"]).to eq("Updated Title")
    end

    it "allows an admin to update any artwork" do
      patch "/api/artworks/#{artwork.id}",
            params: { artwork: { title: "Admin Updated" } },
            headers: auth_headers(admin_user)

      expect(response).to have_http_status(:ok)
      expect(JSON.parse(response.body)["title"]).to eq("Admin Updated")
    end

    it "returns 403 when a different artist tries to update" do
      other_artist = Artist.create!(name: "Other", nationality: "UK", stripe_connect_status: "pending")
      other_user = User.create!(email: "other@example.com", role: "artist", artist: other_artist)

      patch "/api/artworks/#{artwork.id}",
            params: { artwork: { title: "Hacked" } },
            headers: auth_headers(other_user)

      expect(response).to have_http_status(:forbidden)
    end

    it "returns 401 without authentication" do
      patch "/api/artworks/#{artwork.id}", params: { artwork: { title: "No Auth" } }
      expect(response).to have_http_status(:unauthorized)
    end

    it "returns 422 with invalid params" do
      patch "/api/artworks/#{artwork.id}",
            params: { artwork: { title: "" } },
            headers: auth_headers(artist_user)

      expect(response).to have_http_status(:unprocessable_entity)
    end
  end

  describe "GET /api/artworks/:artwork_id/colors" do
    it "returns the color palette for an artwork" do
      ArtworkColor.create!(
        artwork: artwork, hex: "#FF5733", lab_l: 50, lab_a: 60, lab_b: 40,
        coverage_pct: 25, sort_order: 1
      )
      ArtworkColor.create!(
        artwork: artwork, hex: "#3366FF", lab_l: 40, lab_a: -10, lab_b: -60,
        coverage_pct: 15, sort_order: 2
      )

      get "/api/artworks/#{artwork.id}/colors"
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json.length).to eq(2)
      # Colors are ordered by sort_order via default_scope
      expect(json.first["hex"]).to eq("#FF5733")
      expect(json.last["hex"]).to eq("#3366FF")
    end
  end
end
