require "rails_helper"

RSpec.describe Artwork, type: :model do
  let(:artist) do
    Artist.create!(name: "Test Artist", nationality: "US", stripe_connect_status: "pending")
  end

  def build_artwork(overrides = {})
    attrs = {
      title: "Sunset Over Mountains",
      medium: "Oil on canvas",
      year: 2024,
      starting_price_cents: 50_000,
      status: "draft",
      artist: artist
    }.merge(overrides)
    Artwork.new(attrs)
  end

  describe "validations" do
    it "is valid with all required attributes" do
      artwork = build_artwork
      expect(artwork).to be_valid
    end

    it "requires a title" do
      artwork = build_artwork(title: nil)
      expect(artwork).not_to be_valid
      expect(artwork.errors[:title]).to include("can't be blank")
    end

    it "enforces title max length of 200" do
      artwork = build_artwork(title: "x" * 201)
      expect(artwork).not_to be_valid
      expect(artwork.errors[:title]).to be_present
    end

    it "allows title up to 200 characters" do
      artwork = build_artwork(title: "x" * 200)
      expect(artwork).to be_valid
    end

    it "allows nil description" do
      artwork = build_artwork(description: nil)
      expect(artwork).to be_valid
    end

    it "enforces description max length of 5000" do
      artwork = build_artwork(description: "x" * 5001)
      expect(artwork).not_to be_valid
      expect(artwork.errors[:description]).to be_present
    end

    it "requires a medium" do
      artwork = build_artwork(medium: nil)
      expect(artwork).not_to be_valid
      expect(artwork.errors[:medium]).to include("can't be blank")
    end

    it "requires a year" do
      artwork = build_artwork(year: nil)
      expect(artwork).not_to be_valid
      expect(artwork.errors[:year]).to include("can't be blank")
    end

    it "rejects year below 1000" do
      artwork = build_artwork(year: 999)
      expect(artwork).not_to be_valid
      expect(artwork.errors[:year]).to be_present
    end

    it "rejects year in the future" do
      artwork = build_artwork(year: Date.current.year + 1)
      expect(artwork).not_to be_valid
      expect(artwork.errors[:year]).to be_present
    end

    it "accepts year equal to current year" do
      artwork = build_artwork(year: Date.current.year)
      expect(artwork).to be_valid
    end

    it "requires starting_price_cents" do
      artwork = build_artwork(starting_price_cents: nil)
      expect(artwork).not_to be_valid
      expect(artwork.errors[:starting_price_cents]).to include("can't be blank")
    end

    it "rejects starting_price_cents of 0" do
      artwork = build_artwork(starting_price_cents: 0)
      expect(artwork).not_to be_valid
    end

    it "rejects negative starting_price_cents" do
      artwork = build_artwork(starting_price_cents: -100)
      expect(artwork).not_to be_valid
    end

    it "validates status inclusion" do
      artwork = build_artwork(status: "invalid_status")
      expect(artwork).not_to be_valid
      expect(artwork.errors[:status]).to be_present
    end

    %w[draft listed sold archived].each do |valid_status|
      it "accepts status '#{valid_status}'" do
        artwork = build_artwork(status: valid_status)
        expect(artwork).to be_valid
      end
    end

    it "validates auction_mode inclusion when set" do
      artwork = build_artwork(auction_mode: "invalid_mode")
      expect(artwork).not_to be_valid
      expect(artwork.errors[:auction_mode]).to be_present
    end

    it "allows nil auction_mode" do
      artwork = build_artwork(auction_mode: nil)
      expect(artwork).to be_valid
    end

    %w[timed live_drop open_bidding fixed_price].each do |valid_mode|
      it "accepts auction_mode '#{valid_mode}'" do
        artwork = build_artwork(auction_mode: valid_mode)
        expect(artwork).to be_valid
      end
    end
  end

  describe "associations" do
    it "belongs to an artist" do
      artwork = build_artwork
      expect(artwork.artist).to eq(artist)
    end

    it "has many artwork_images" do
      artwork = build_artwork
      artwork.save!
      artwork.artwork_images.create!(url: "https://example.com/img.jpg", position: 0)
      expect(artwork.artwork_images.count).to eq(1)
    end

    it "destroys artwork_images when destroyed" do
      artwork = build_artwork
      artwork.save!
      artwork.artwork_images.create!(url: "https://example.com/img.jpg", position: 0)
      expect { artwork.destroy! }.to change(ArtworkImage, :count).by(-1)
    end

    it "has many artwork_colors" do
      artwork = build_artwork
      artwork.save!
      artwork.artwork_colors.create!(
        hex: "#FF5733", lab_l: 50.0, lab_a: 60.0, lab_b: 40.0,
        coverage_pct: 25.0, sort_order: 1
      )
      expect(artwork.artwork_colors.count).to eq(1)
    end

    it "destroys artwork_colors when destroyed" do
      artwork = build_artwork
      artwork.save!
      artwork.artwork_colors.create!(
        hex: "#FF5733", lab_l: 50.0, lab_a: 60.0, lab_b: 40.0,
        coverage_pct: 25.0, sort_order: 1
      )
      expect { artwork.destroy! }.to change(ArtworkColor, :count).by(-1)
    end
  end

  describe "scopes" do
    before do
      Artwork.create!(title: "Listed Art", medium: "Oil", year: 2020, starting_price_cents: 1000, status: "listed", artist: artist)
      Artwork.create!(title: "Draft Art", medium: "Watercolor", year: 2022, starting_price_cents: 2000, status: "draft", artist: artist)
      Artwork.create!(title: "Old Art", medium: "Oil", year: 1800, starting_price_cents: 5000, status: "listed", artist: artist)
    end

    it ".listed returns only listed artworks" do
      expect(Artwork.listed.pluck(:title)).to match_array(["Listed Art", "Old Art"])
    end

    it ".by_artist scopes to a specific artist" do
      other_artist = Artist.create!(name: "Other", nationality: "UK", stripe_connect_status: "pending")
      Artwork.create!(title: "Other Art", medium: "Acrylic", year: 2023, starting_price_cents: 1500, status: "draft", artist: other_artist)

      expect(Artwork.by_artist(artist.id).count).to eq(3)
      expect(Artwork.by_artist(other_artist.id).count).to eq(1)
    end

    it ".by_medium filters by medium" do
      expect(Artwork.by_medium("Oil").count).to eq(2)
      expect(Artwork.by_medium("Watercolor").count).to eq(1)
    end

    it ".by_year_range filters by year range" do
      expect(Artwork.by_year_range(2019, 2023).count).to eq(2)
      expect(Artwork.by_year_range(1700, 1900).count).to eq(1)
    end
  end
end
