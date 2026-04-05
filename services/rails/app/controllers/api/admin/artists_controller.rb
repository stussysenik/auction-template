module Api
  module Admin
    class ArtistsController < ApplicationController
      before_action :require_admin!
      before_action :set_artist, only: [:suspend, :unsuspend]

      # GET /api/admin/artists
      # Paginated list of all artists with artwork counts.
      def index
        page = (params[:page] || 1).to_i
        per_page = (params[:per_page] || 25).to_i

        artists = Artist
          .left_joins(:artworks)
          .group(:id)
          .select("artists.*, COUNT(artworks.id) AS artworks_count")
          .order(created_at: :desc)
          .page(page)
          .per(per_page)

        render json: artists.map { |a|
          {
            id: a.id,
            name: a.name,
            nationality: a.nationality,
            artworks_count: a.artworks_count,
            stripe_connect_status: a.stripe_connect_status,
            suspended: a.suspended,
            created_at: a.created_at
          }
        }
      end

      # PATCH /api/admin/artists/:id/suspend
      def suspend
        @artist.update!(suspended: true)
        render json: { id: @artist.id, suspended: @artist.suspended }
      end

      # PATCH /api/admin/artists/:id/unsuspend
      def unsuspend
        @artist.update!(suspended: false)
        render json: { id: @artist.id, suspended: @artist.suspended }
      end

      private

      def set_artist
        @artist = Artist.find(params[:id])
      end
    end
  end
end
