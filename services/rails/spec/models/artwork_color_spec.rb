require "rails_helper"

RSpec.describe ArtworkColor, type: :model do
  let(:artist) do
    Artist.create!(name: "Test Artist", nationality: "US", stripe_connect_status: "pending")
  end

  let(:artwork) do
    Artwork.create!(
      title: "Test Art", medium: "Oil", year: 2024,
      starting_price_cents: 1000, status: "draft", artist: artist
    )
  end

  def build_color(overrides = {})
    attrs = {
      artwork: artwork,
      hex: "#FF5733",
      lab_l: 50.0,
      lab_a: 60.0,
      lab_b: 40.0,
      coverage_pct: 25.0,
      sort_order: 1
    }.merge(overrides)
    ArtworkColor.new(attrs)
  end

  describe "validations" do
    it "is valid with all required attributes" do
      expect(build_color).to be_valid
    end

    it "requires hex" do
      color = build_color(hex: nil)
      expect(color).not_to be_valid
    end

    it "requires hex to be exactly 7 characters" do
      expect(build_color(hex: "#FFF")).not_to be_valid
      expect(build_color(hex: "#FF573300")).not_to be_valid
    end

    it "requires hex to match #RRGGBB format" do
      expect(build_color(hex: "#GGGGGG")).not_to be_valid
      expect(build_color(hex: "FF5733A")).not_to be_valid
    end

    it "validates lab_l range 0-100" do
      expect(build_color(lab_l: -1)).not_to be_valid
      expect(build_color(lab_l: 101)).not_to be_valid
      expect(build_color(lab_l: 0)).to be_valid
      expect(build_color(lab_l: 100)).to be_valid
    end

    it "requires lab_a and lab_b" do
      expect(build_color(lab_a: nil)).not_to be_valid
      expect(build_color(lab_b: nil)).not_to be_valid
    end

    it "validates coverage_pct range 0-100" do
      expect(build_color(coverage_pct: -1)).not_to be_valid
      expect(build_color(coverage_pct: 101)).not_to be_valid
      expect(build_color(coverage_pct: 0)).to be_valid
      expect(build_color(coverage_pct: 100)).to be_valid
    end

    it "validates sort_order in 1..32" do
      expect(build_color(sort_order: 0)).not_to be_valid
      expect(build_color(sort_order: 33)).not_to be_valid
      expect(build_color(sort_order: 1)).to be_valid
      expect(build_color(sort_order: 32)).to be_valid
    end
  end

  describe "default_scope" do
    it "orders by sort_order ascending" do
      ArtworkColor.create!(artwork: artwork, hex: "#333333", lab_l: 20, lab_a: 0, lab_b: 0, coverage_pct: 10, sort_order: 3)
      ArtworkColor.create!(artwork: artwork, hex: "#111111", lab_l: 10, lab_a: 0, lab_b: 0, coverage_pct: 10, sort_order: 1)
      ArtworkColor.create!(artwork: artwork, hex: "#222222", lab_l: 15, lab_a: 0, lab_b: 0, coverage_pct: 10, sort_order: 2)

      expect(artwork.artwork_colors.pluck(:sort_order)).to eq([1, 2, 3])
    end
  end
end
