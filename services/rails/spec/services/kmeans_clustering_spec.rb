require "rails_helper"

RSpec.describe KmeansClustering do
  describe "#fit" do
    it "returns empty array for empty input" do
      clusterer = KmeansClustering.new(k: 3)
      result = clusterer.fit([])
      expect(result).to eq([])
    end

    it "produces exactly k clusters" do
      # Generate 3 tight clusters in CIELAB space
      points = []
      # Cluster 1: dark reds (low L, high a)
      50.times { points << [20.0 + rand * 2, 40.0 + rand * 2, 10.0 + rand * 2] }
      # Cluster 2: bright greens (high L, low a)
      50.times { points << [70.0 + rand * 2, -40.0 + rand * 2, 30.0 + rand * 2] }
      # Cluster 3: mid blues (mid L, negative b)
      50.times { points << [50.0 + rand * 2, 10.0 + rand * 2, -50.0 + rand * 2] }

      clusterer = KmeansClustering.new(k: 3, max_iterations: 100)
      results = clusterer.fit(points)

      expect(results.size).to eq(3)
    end

    it "coverage percentages sum to 100%" do
      points = 100.times.map { [rand * 100, rand * 200 - 100, rand * 200 - 100] }

      clusterer = KmeansClustering.new(k: 5)
      results = clusterer.fit(points)

      total_coverage = results.sum { |r| r[:coverage_pct] }
      expect(total_coverage).to be_within(0.1).of(100.0)
    end

    it "returns results sorted by coverage (most dominant first)" do
      points = 200.times.map { [rand * 100, rand * 200 - 100, rand * 200 - 100] }

      clusterer = KmeansClustering.new(k: 5)
      results = clusterer.fit(points)

      coverages = results.map { |r| r[:coverage_pct] }
      expect(coverages).to eq(coverages.sort.reverse)
    end

    it "converges for well-separated clusters" do
      points = []
      # Two very distinct clusters
      100.times { points << [10.0, 10.0, 10.0] }
      100.times { points << [90.0, -80.0, -80.0] }

      clusterer = KmeansClustering.new(k: 2, max_iterations: 50)
      results = clusterer.fit(points)

      # Each cluster should have ~50% coverage
      results.each do |r|
        expect(r[:coverage_pct]).to be_within(1.0).of(50.0)
      end

      # Centroids should be near the cluster centers
      centroids = results.map { |r| r[:centroid] }
      centroid_ls = centroids.map { |c| c[0] }.sort
      expect(centroid_ls.first).to be_within(1.0).of(10.0)
      expect(centroid_ls.last).to be_within(1.0).of(90.0)
    end

    it "each result has centroid, count, and coverage_pct keys" do
      points = 50.times.map { [rand * 100, rand * 50 - 25, rand * 50 - 25] }

      clusterer = KmeansClustering.new(k: 3)
      results = clusterer.fit(points)

      results.each do |r|
        expect(r).to have_key(:centroid)
        expect(r).to have_key(:count)
        expect(r).to have_key(:coverage_pct)
        expect(r[:centroid]).to be_an(Array)
        expect(r[:centroid].size).to eq(3)
      end
    end

    it "total count equals number of input points" do
      points = 75.times.map { [rand * 100, rand * 100 - 50, rand * 100 - 50] }

      clusterer = KmeansClustering.new(k: 4)
      results = clusterer.fit(points)

      total_count = results.sum { |r| r[:count] }
      expect(total_count).to eq(75)
    end
  end
end
