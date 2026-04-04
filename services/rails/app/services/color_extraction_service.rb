# Orchestrates the full color extraction pipeline for an artwork image.
#
# Pipeline:
#   1. Load image via MiniMagick and downsample if oversized
#   2. Extract raw pixel data as RGB triplets
#   3. Random-sample pixels for performance (10k from potentially millions)
#   4. Convert sampled pixels to CIELAB color space
#   5. Run K-means++ clustering (k=32) to find dominant colors
#   6. Return sorted results with hex values, LAB coordinates, and coverage %
#
# Why k=32? Artwork color palettes are rich — 5-8 clusters lose subtle
# gradients in shadows and highlights. 32 captures the full tonal range
# while staying fast enough for background job processing.
class ColorExtractionService
  MAX_DIMENSION = 4000     # Downsample images larger than this
  SAMPLE_SIZE = 10_000     # Random pixel sample for K-means performance

  # Extract dominant colors from an image.
  # Returns an array of hashes: { hex: "#RRGGBB", lab: [L, a, b], coverage_pct: Float }
  def self.extract(image_path)
    pixels = load_pixels(image_path)
    lab_pixels = pixels.map { |r, g, b| ColorMath.rgb_to_lab(r, g, b) }

    # K-means++ with k=32 clusters
    clusterer = KmeansClustering.new(k: 32)
    results = clusterer.fit(lab_pixels)

    results.map do |result|
      {
        hex: ColorMath.lab_to_hex(*result[:centroid]),
        lab: result[:centroid],
        coverage_pct: result[:coverage_pct]
      }
    end
  end

  private

  # Load pixel data from an image file, downsampling large images
  # and random-sampling pixels for performance.
  def self.load_pixels(image_path)
    image = MiniMagick::Image.open(image_path)

    # Downsample oversized images (the ">" suffix means only shrink, never enlarge)
    if image.width > MAX_DIMENSION || image.height > MAX_DIMENSION
      image.resize "#{MAX_DIMENSION}x#{MAX_DIMENSION}>"
    end

    # get_pixels returns a 2D array of rows, each containing [R, G, B] triplets.
    # Flatten to a simple array of [R, G, B] arrays.
    blob = image.get_pixels.flatten.each_slice(3).to_a

    # Random sample for K-means performance — 10k pixels is more than enough
    # for accurate color clustering while keeping compute time under 1 second.
    if blob.size > SAMPLE_SIZE
      blob.sample(SAMPLE_SIZE)
    else
      blob
    end
  end
end
