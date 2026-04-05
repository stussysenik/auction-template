module Api
  module Admin
    class AuctionsController < ApplicationController
      before_action :require_admin!

      # GET /api/admin/auctions
      # Returns all active auctions: listed artworks with a non-null auction_mode.
      def index
        auctions = Artwork
          .includes(:artist)
          .listed
          .where.not(auction_mode: nil)
          .order(created_at: :desc)

        render json: auctions.map { |aw|
          {
            id: aw.id,
            title: aw.title,
            artist_name: aw.artist.name,
            auction_mode: aw.auction_mode,
            starting_price_cents: aw.starting_price_cents,
            created_at: aw.created_at
          }
        }
      end
    end
  end
end
