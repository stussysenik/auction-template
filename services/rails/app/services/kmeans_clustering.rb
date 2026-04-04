# K-means++ clustering in CIELAB color space.
#
# K-means++ improves on naive K-means by spreading initial centroids apart,
# which reduces convergence time and avoids poor local minima. The algorithm:
#
#   1. Pick the first centroid uniformly at random from the data points.
#   2. For each subsequent centroid, choose a point with probability
#      proportional to its squared distance from the nearest existing centroid.
#   3. Run standard K-means (assign, update) until convergence or max iterations.
#
# We use Euclidean distance in CIELAB space because CIELAB is designed so
# that Euclidean distance approximates perceptual color difference (Delta E).
class KmeansClustering
  attr_reader :centroids, :assignments, :k

  # k: number of clusters (32 captures fine color gradients in artwork)
  # max_iterations: hard stop to prevent runaway convergence
  # tolerance: unused currently but reserved for early-stop on centroid drift
  def initialize(k: 32, max_iterations: 50, tolerance: 0.001)
    @k = k
    @max_iterations = max_iterations
    @tolerance = tolerance
  end

  # Fit K-means++ to an array of [L, a, b] points.
  # Returns an array of hashes sorted by coverage (most dominant color first):
  #   { centroid: [L, a, b], count: N, coverage_pct: Float }
  def fit(points)
    return [] if points.empty?

    # K-means++ initialization: spread centroids to maximize coverage
    @centroids = initialize_centroids(points)
    @assignments = Array.new(points.size, 0)

    @max_iterations.times do
      # Assignment step: assign each point to its nearest centroid
      new_assignments = points.each_with_index.map do |point, _|
        nearest_centroid(point)
      end

      # Check convergence: if no assignments changed, we're done
      break if new_assignments == @assignments
      @assignments = new_assignments

      # Update step: recompute each centroid as the mean of its cluster
      @centroids = update_centroids(points)
    end

    # Calculate what percentage of pixels each cluster covers
    counts = Array.new(@k, 0)
    @assignments.each { |a| counts[a] += 1 }
    total = points.size.to_f

    @centroids.each_with_index.map do |c, i|
      { centroid: c, count: counts[i], coverage_pct: (counts[i] / total * 100).round(2) }
    end.sort_by { |r| -r[:coverage_pct] }
  end

  private

  # K-means++ initialization: probabilistic seeding that ensures
  # centroids are well-spread across the color space.
  def initialize_centroids(points)
    centroids = [points.sample]

    (@k - 1).times do
      # For each point, find its squared distance to the nearest existing centroid
      distances = points.map do |p|
        centroids.map { |c| distance_sq(p, c) }.min
      end
      total = distances.sum

      # Weighted random selection: points farther from existing centroids
      # are more likely to be chosen, ensuring good spread.
      probs = distances.map { |d| d / total }

      r = rand
      cumulative = 0.0
      idx = probs.each_with_index do |prob, i|
        cumulative += prob
        break i if cumulative >= r
      end
      idx = points.size - 1 unless idx.is_a?(Integer)

      centroids << points[idx]
    end

    centroids
  end

  # Find the index of the nearest centroid for a given point
  def nearest_centroid(point)
    @centroids.each_with_index.min_by { |c, _| distance_sq(point, c) }.last
  end

  # Recompute centroids as the mean position of all assigned points.
  # Empty clusters retain their previous centroid to avoid NaN.
  def update_centroids(points)
    new_centroids = Array.new(@k) { [0.0, 0.0, 0.0] }
    counts = Array.new(@k, 0)

    points.each_with_index do |point, i|
      cluster = @assignments[i]
      new_centroids[cluster] = new_centroids[cluster].zip(point).map { |a, b| a + b }
      counts[cluster] += 1
    end

    new_centroids.each_with_index.map do |c, i|
      if counts[i] > 0
        c.map { |v| v / counts[i] }
      else
        @centroids[i]  # Keep old centroid if empty cluster
      end
    end
  end

  # Squared Euclidean distance between two CIELAB points.
  # We skip the sqrt since we only need relative comparisons.
  def distance_sq(a, b)
    (a[0] - b[0])**2 + (a[1] - b[1])**2 + (a[2] - b[2])**2
  end
end
