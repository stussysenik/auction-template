module Api
  module Admin
    class ArtworksController < ApplicationController
      before_action :require_admin!
      before_action :set_artwork, only: [:force_archive]

      # GET /api/admin/artworks
      # Paginated list, filterable by status param.
      def index
        page = (params[:page] || 1).to_i
        per_page = (params[:per_page] || 25).to_i

        artworks = Artwork.includes(:artist).order(created_at: :desc)
        artworks = artworks.where(status: params[:status]) if params[:status].present?

        artworks = artworks.page(page).per(per_page)

        render json: artworks.map { |aw|
          {
            id: aw.id,
            title: aw.title,
            artist_name: aw.artist.name,
            status: aw.status,
            auction_mode: aw.auction_mode,
            starting_price_cents: aw.starting_price_cents,
            created_at: aw.created_at
          }
        }
      end

      # POST /api/admin/artworks/:id/force_archive
      # Archives an artwork regardless of its current status.
      def force_archive
        @artwork.update!(status: "archived")
        render json: { id: @artwork.id, status: @artwork.status }
      end

      private

      def set_artwork
        @artwork = Artwork.find(params[:id])
      end
    end
  end
end
