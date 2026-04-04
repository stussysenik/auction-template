module Api
  class ColorsController < ApplicationController
    # GET /api/artworks/:artwork_id/colors
    # Returns the extracted CIELAB color palette for an artwork,
    # ordered by sort_order (most dominant color first).
    def show
      artwork = Artwork.find(params[:artwork_id])
      colors = artwork.artwork_colors.order(:sort_order)
      render json: colors
    end
  end
end
