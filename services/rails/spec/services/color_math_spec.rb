require "rails_helper"

RSpec.describe ColorMath do
  describe ".rgb_to_lab" do
    it "converts pure black correctly" do
      l, a, b = ColorMath.rgb_to_lab(0, 0, 0)
      expect(l).to be_within(0.01).of(0.0)
      expect(a).to be_within(0.01).of(0.0)
      expect(b).to be_within(0.01).of(0.0)
    end

    it "converts pure white correctly" do
      l, a, b = ColorMath.rgb_to_lab(255, 255, 255)
      expect(l).to be_within(0.01).of(100.0)
      expect(a).to be_within(0.5).of(0.0)
      expect(b).to be_within(0.5).of(0.0)
    end

    it "converts pure red correctly" do
      l, a, b = ColorMath.rgb_to_lab(255, 0, 0)
      # Known CIELAB values for sRGB red: L*~53.23, a*~80.11, b*~67.22
      expect(l).to be_within(1.0).of(53.23)
      expect(a).to be_within(1.0).of(80.11)
      expect(b).to be_within(1.0).of(67.22)
    end

    it "converts pure green correctly" do
      l, a, b = ColorMath.rgb_to_lab(0, 128, 0)
      # Known CIELAB for sRGB (0,128,0): L*~46.23, a*~-51.70, b*~49.90
      expect(l).to be_within(2.0).of(46.23)
      expect(a).to be_within(2.0).of(-51.70)
      expect(b).to be_within(2.0).of(49.90)
    end

    it "converts pure blue correctly" do
      l, a, b = ColorMath.rgb_to_lab(0, 0, 255)
      # Known CIELAB for sRGB blue: L*~32.30, a*~79.20, b*~-107.86
      expect(l).to be_within(1.0).of(32.30)
      expect(a).to be_within(1.0).of(79.20)
      expect(b).to be_within(1.0).of(-107.86)
    end

    it "converts mid-gray correctly" do
      l, a, b = ColorMath.rgb_to_lab(128, 128, 128)
      # Mid-gray should have near-zero a* and b* (achromatic)
      expect(l).to be_within(2.0).of(53.59)
      expect(a).to be_within(0.5).of(0.0)
      expect(b).to be_within(0.5).of(0.0)
    end

    it "returns an array of three floats" do
      result = ColorMath.rgb_to_lab(100, 150, 200)
      expect(result).to be_an(Array)
      expect(result.size).to eq(3)
      result.each { |v| expect(v).to be_a(Float) }
    end
  end

  describe ".lab_to_hex" do
    it "converts CIELAB black to #000000" do
      hex = ColorMath.lab_to_hex(0.0, 0.0, 0.0)
      expect(hex).to eq("#000000")
    end

    it "converts CIELAB white to #FFFFFF" do
      hex = ColorMath.lab_to_hex(100.0, 0.0, 0.0)
      # Allow slight rounding — should be very close to white
      expect(hex).to match(/\A#F[A-F0-9]F[A-F0-9]F[A-F0-9]\z/)
    end

    it "returns a valid hex string format" do
      hex = ColorMath.lab_to_hex(50.0, 20.0, -30.0)
      expect(hex).to match(/\A#[0-9A-F]{6}\z/)
    end
  end

  describe "round-trip conversion" do
    [
      [255, 0, 0],     # red
      [0, 255, 0],     # green
      [0, 0, 255],     # blue
      [255, 255, 0],   # yellow
      [128, 128, 128], # gray
      [0, 0, 0],       # black
      [255, 255, 255], # white
    ].each do |r, g, b|
      it "round-trips RGB(#{r}, #{g}, #{b}) through LAB and back within 1 unit" do
        lab = ColorMath.rgb_to_lab(r, g, b)
        hex = ColorMath.lab_to_hex(*lab)

        # Parse hex back to RGB
        rt_r = hex[1..2].to_i(16)
        rt_g = hex[3..4].to_i(16)
        rt_b = hex[5..6].to_i(16)

        expect(rt_r).to be_within(1).of(r)
        expect(rt_g).to be_within(1).of(g)
        expect(rt_b).to be_within(1).of(b)
      end
    end
  end
end
