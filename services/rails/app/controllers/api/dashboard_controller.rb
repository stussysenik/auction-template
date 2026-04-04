module Api
  class DashboardController < ApplicationController
    before_action :authenticate_user!
    before_action :require_artist!

    # GET /api/dashboard
    # Returns a summary of the current artist's activity:
    #   - active_listings_count: artworks with status "listed"
    #   - ongoing_auctions_count: listed artworks that have an auction_mode set
    #   - total_revenue_cents: sum of completed payment amounts
    #   - sales_history: paginated list of completed payments
    #   - pending_payouts: stub for future Stripe Connect integration
    def show
      artist = current_user.artist
      unless artist
        return render json: { error: "No artist profile found" }, status: :not_found
      end

      artworks = artist.artworks
      completed_payments = Payment.for_artist(artist.id).completed

      page = (params[:page] || 1).to_i
      per_page = (params[:per_page] || 20).to_i
      sales = completed_payments.order(created_at: :desc)
                                .offset((page - 1) * per_page)
                                .limit(per_page)

      render json: {
        active_listings_count: artworks.listed.count,
        ongoing_auctions_count: artworks.listed.where.not(auction_mode: nil).count,
        total_revenue_cents: completed_payments.sum(:amount_cents),
        sales_history: sales.as_json(
          only: [:id, :amount_cents, :currency, :status, :created_at],
          include: { artwork: { only: [:id, :title] } }
        ),
        sales_total: completed_payments.count,
        sales_page: page,
        sales_per_page: per_page,
        pending_payouts: []  # TODO: Integrate with Stripe Connect for real payout data
      }
    end
  end
end
