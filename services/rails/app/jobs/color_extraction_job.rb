# Background job that extracts dominant colors from an artwork's primary image.
#
# Triggered after image upload. Runs the full CIELAB extraction pipeline
# and stores 32 perceptually clustered colors in the artwork_colors table.
#
# The job is idempotent — re-running it replaces all existing colors
# for the artwork within a transaction (no partial state).
class ColorExtractionJob < ApplicationJob
  queue_as :default

  def perform(artwork_id)
    artwork = Artwork.find(artwork_id)
    primary_image = artwork.artwork_images.first
    return unless primary_image

    # Run the full extraction pipeline
    colors = ColorExtractionService.extract(primary_image.url)

    # Atomic replace: delete old colors and insert new ones in one transaction.
    # This prevents the API from ever serving a partial color palette.
    ActiveRecord::Base.transaction do
      artwork.artwork_colors.delete_all
      colors.each_with_index do |color, index|
        artwork.artwork_colors.create!(
          hex: color[:hex],
          lab_l: color[:lab][0],
          lab_a: color[:lab][1],
          lab_b: color[:lab][2],
          coverage_pct: color[:coverage_pct],
          sort_order: index + 1
        )
      end
    end
  end
end
