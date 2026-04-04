require "rails_helper"

RSpec.describe ArtworkImage, type: :model do
  let(:artist) do
    Artist.create!(name: "Test Artist", nationality: "US", stripe_connect_status: "pending")
  end

  let(:artwork) do
    Artwork.create!(
      title: "Test Art", medium: "Oil", year: 2024,
      starting_price_cents: 1000, status: "draft", artist: artist
    )
  end

  describe "validations" do
    it "is valid with required attributes" do
      image = ArtworkImage.new(artwork: artwork, url: "https://example.com/img.jpg", position: 0)
      expect(image).to be_valid
    end

    it "requires a url" do
      image = ArtworkImage.new(artwork: artwork, url: nil, position: 0)
      expect(image).not_to be_valid
      expect(image.errors[:url]).to include("can't be blank")
    end

    it "requires a position" do
      image = ArtworkImage.new(artwork: artwork, url: "https://example.com/img.jpg", position: nil)
      expect(image).not_to be_valid
      expect(image.errors[:position]).to include("can't be blank")
    end

    it "rejects negative position" do
      image = ArtworkImage.new(artwork: artwork, url: "https://example.com/img.jpg", position: -1)
      expect(image).not_to be_valid
    end
  end

  describe "default_scope" do
    it "orders by position ascending" do
      ArtworkImage.create!(artwork: artwork, url: "https://example.com/c.jpg", position: 2)
      ArtworkImage.create!(artwork: artwork, url: "https://example.com/a.jpg", position: 0)
      ArtworkImage.create!(artwork: artwork, url: "https://example.com/b.jpg", position: 1)

      expect(artwork.artwork_images.pluck(:position)).to eq([0, 1, 2])
    end
  end
end
