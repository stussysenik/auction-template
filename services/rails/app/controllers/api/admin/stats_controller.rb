module Api
  module Admin
    class StatsController < ApplicationController
      before_action :require_admin!

      def show
        render json: {
          total_artists: Artist.count,
          total_artworks: Artwork.count,
          active_auctions: Artwork.listed.where.not(auction_mode: nil).count,
          total_revenue_cents: Payment.completed.sum(:amount_cents),
          total_users: User.count
        }
      end
    end
  end
end
