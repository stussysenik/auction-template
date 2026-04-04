# Exposes payment history for buyers and artists.
#
# Buyers see their own payments. Artists see payments for all their artworks.
# Results are paginated (20 per page) and ordered newest-first.
module Api
  class PaymentsController < ApplicationController
    before_action :authenticate_user!

    # GET /api/payments
    # Returns paginated payment records for the current user.
    # Artists see payments across all their artworks; buyers see their own.
    def index
      payments = if current_user.artist?
        Payment.for_artist(current_user.artist_id)
      else
        current_user.payments
      end

      payments = payments.order(created_at: :desc).page(params[:page]).per(20)
      render json: payments
    end

    # GET /api/payments/:id
    # Returns a single payment belonging to the current user.
    def show
      payment = current_user.payments.find(params[:id])
      render json: payment
    end
  end
end
