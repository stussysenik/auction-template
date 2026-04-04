require "rails_helper"

RSpec.describe "Api::ArtworkImages", type: :request do
  let(:artist) do
    Artist.create!(name: "Image Artist", nationality: "US", stripe_connect_status: "pending")
  end

  let(:artist_user) do
    User.create!(email: "artist@example.com", role: "artist", artist: artist)
  end

  let(:buyer) do
    User.create!(email: "buyer@example.com", role: "buyer")
  end

  let(:artwork) do
    Artwork.create!(
      title: "Test Art", medium: "Oil", year: 2024,
      starting_price_cents: 1000, status: "draft", artist: artist
    )
  end

  describe "POST /api/artworks/:artwork_id/images" do
    it "creates an image for the artwork" do
      post "/api/artworks/#{artwork.id}/images",
           params: { image: { url: "https://example.com/photo.jpg", position: 0 } },
           headers: auth_headers(artist_user)

      expect(response).to have_http_status(:created)
      json = JSON.parse(response.body)
      expect(json["url"]).to eq("https://example.com/photo.jpg")
      expect(json["position"]).to eq(0)
    end

    it "returns 401 without authentication" do
      post "/api/artworks/#{artwork.id}/images",
           params: { image: { url: "https://example.com/photo.jpg", position: 0 } }

      expect(response).to have_http_status(:unauthorized)
    end

    it "returns 403 for non-owner" do
      post "/api/artworks/#{artwork.id}/images",
           params: { image: { url: "https://example.com/photo.jpg", position: 0 } },
           headers: auth_headers(buyer)

      expect(response).to have_http_status(:forbidden)
    end

    it "returns 422 with invalid params" do
      post "/api/artworks/#{artwork.id}/images",
           params: { image: { url: "", position: 0 } },
           headers: auth_headers(artist_user)

      expect(response).to have_http_status(:unprocessable_entity)
    end
  end

  describe "DELETE /api/artworks/:artwork_id/images/:id" do
    let!(:image) do
      ArtworkImage.create!(artwork: artwork, url: "https://example.com/photo.jpg", position: 0)
    end

    it "deletes the image" do
      delete "/api/artworks/#{artwork.id}/images/#{image.id}",
             headers: auth_headers(artist_user)

      expect(response).to have_http_status(:no_content)
      expect(ArtworkImage.find_by(id: image.id)).to be_nil
    end

    it "returns 401 without authentication" do
      delete "/api/artworks/#{artwork.id}/images/#{image.id}"
      expect(response).to have_http_status(:unauthorized)
    end

    it "returns 403 for non-owner" do
      delete "/api/artworks/#{artwork.id}/images/#{image.id}",
             headers: auth_headers(buyer)

      expect(response).to have_http_status(:forbidden)
    end
  end
end
