require "rails_helper"

RSpec.describe ColorExtractionService do
  describe ".extract" do
    let(:test_image_path) { Rails.root.join("spec", "fixtures", "files", "test_artwork.png").to_s }

    before do
      # Create a small test image (20x20 pixels) with known colors
      # using MiniMagick if the fixture doesn't exist yet
      dir = File.dirname(test_image_path)
      FileUtils.mkdir_p(dir)
      unless File.exist?(test_image_path)
        # Create a 20x20 image with a gradient of colors using shell command
        system("magick -size 20x20 plasma:red-blue #{test_image_path}")
      end
    end

    it "returns an array of color results" do
      results = ColorExtractionService.extract(test_image_path)
      expect(results).to be_an(Array)
      expect(results).not_to be_empty
    end

    it "extracts up to 32 colors" do
      results = ColorExtractionService.extract(test_image_path)
      expect(results.size).to be <= 32
    end

    it "each result includes hex, lab, and coverage_pct" do
      results = ColorExtractionService.extract(test_image_path)

      results.each do |color|
        expect(color).to have_key(:hex)
        expect(color).to have_key(:lab)
        expect(color).to have_key(:coverage_pct)
      end
    end

    it "hex values are valid format" do
      results = ColorExtractionService.extract(test_image_path)

      results.each do |color|
        expect(color[:hex]).to match(/\A#[0-9A-F]{6}\z/)
      end
    end

    it "lab values are arrays of 3 numbers" do
      results = ColorExtractionService.extract(test_image_path)

      results.each do |color|
        expect(color[:lab]).to be_an(Array)
        expect(color[:lab].size).to eq(3)
        color[:lab].each { |v| expect(v).to be_a(Numeric) }
      end
    end

    it "coverage percentages sum to approximately 100%" do
      results = ColorExtractionService.extract(test_image_path)

      total = results.sum { |c| c[:coverage_pct] }
      expect(total).to be_within(0.5).of(100.0)
    end

    it "results are sorted by coverage (most dominant first)" do
      results = ColorExtractionService.extract(test_image_path)

      coverages = results.map { |c| c[:coverage_pct] }
      expect(coverages).to eq(coverages.sort.reverse)
    end
  end
end
