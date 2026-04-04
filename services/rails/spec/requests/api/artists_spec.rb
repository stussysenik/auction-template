require "rails_helper"

RSpec.describe "Api::Artists", type: :request do
  let(:artist) do
    Artist.create!(name: "Yayoi Kusama", bio: "Infinity nets", nationality: "JP", stripe_connect_status: "pending")
  end

  let(:buyer) do
    User.create!(email: "buyer@example.com", role: "buyer")
  end

  let(:artist_user) do
    User.create!(email: "artist@example.com", role: "artist", artist: artist)
  end

  let(:admin_user) do
    User.create!(email: "admin@example.com", role: "admin")
  end

  describe "GET /api/artists" do
    it "returns a list of all artists" do
      artist # ensure created
      get "/api/artists"
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json.length).to eq(1)
      expect(json.first["name"]).to eq("Yayoi Kusama")
    end

    it "does not require authentication" do
      get "/api/artists"
      expect(response).to have_http_status(:ok)
    end
  end

  describe "GET /api/artists/:id" do
    it "returns the artist with artwork summary" do
      Artwork.create!(
        title: "Infinity Net", medium: "Acrylic", year: 2020,
        starting_price_cents: 100_000, status: "listed", artist: artist
      )

      get "/api/artists/#{artist.id}"
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["name"]).to eq("Yayoi Kusama")
      expect(json["artworks"].length).to eq(1)
      expect(json["artworks"].first["title"]).to eq("Infinity Net")
    end

    it "returns 404 for a non-existent artist" do
      get "/api/artists/999999"
      expect(response).to have_http_status(:not_found)
    end
  end

  describe "POST /api/artists" do
    it "creates an artist and promotes the user to artist role" do
      post "/api/artists",
           params: { artist: { name: "New Artist", nationality: "US" } },
           headers: auth_headers(buyer)

      expect(response).to have_http_status(:created)
      json = JSON.parse(response.body)
      expect(json["name"]).to eq("New Artist")

      buyer.reload
      expect(buyer.role).to eq("artist")
      expect(buyer.artist_id).to eq(json["id"])
    end

    it "returns 401 without authentication" do
      post "/api/artists", params: { artist: { name: "Nobody", nationality: "US" } }
      expect(response).to have_http_status(:unauthorized)
    end

    it "returns 422 with invalid params" do
      post "/api/artists",
           params: { artist: { name: "", nationality: "US" } },
           headers: auth_headers(buyer)

      expect(response).to have_http_status(:unprocessable_entity)
      json = JSON.parse(response.body)
      expect(json["errors"]).to be_present
    end
  end

  describe "PATCH /api/artists/:id" do
    it "allows the owning artist to update" do
      patch "/api/artists/#{artist.id}",
            params: { artist: { bio: "Updated bio" } },
            headers: auth_headers(artist_user)

      expect(response).to have_http_status(:ok)
      expect(JSON.parse(response.body)["bio"]).to eq("Updated bio")
    end

    it "allows an admin to update any artist" do
      patch "/api/artists/#{artist.id}",
            params: { artist: { bio: "Admin updated" } },
            headers: auth_headers(admin_user)

      expect(response).to have_http_status(:ok)
      expect(JSON.parse(response.body)["bio"]).to eq("Admin updated")
    end

    it "returns 403 when a different artist tries to update" do
      other_artist = Artist.create!(name: "Other", nationality: "UK", stripe_connect_status: "pending")
      other_user = User.create!(email: "other@example.com", role: "artist", artist: other_artist)

      patch "/api/artists/#{artist.id}",
            params: { artist: { bio: "Hacked" } },
            headers: auth_headers(other_user)

      expect(response).to have_http_status(:forbidden)
    end

    it "returns 401 without authentication" do
      patch "/api/artists/#{artist.id}", params: { artist: { bio: "No auth" } }
      expect(response).to have_http_status(:unauthorized)
    end
  end
end
