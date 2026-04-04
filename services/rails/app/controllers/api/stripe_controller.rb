# Handles Stripe Connect onboarding for artists.
#
# Artists need a Stripe Express account to receive payouts from the platform.
# This controller orchestrates the onboarding flow:
#   1. POST /api/stripe/onboard   — creates the account (if needed) and returns a Stripe-hosted onboarding URL
#   2. GET  /api/stripe/onboard/complete — checks if onboarding finished and updates artist status
module Api
  class StripeController < ApplicationController
    before_action :authenticate_user!

    # POST /api/stripe/onboard
    # Returns { url: "https://connect.stripe.com/..." } for the artist to complete KYC.
    def onboard
      artist = current_user.artist
      return render json: { error: 'Not an artist' }, status: :forbidden unless artist

      if artist.stripe_account_id.nil?
        StripeConnectService.create_account(artist)
      end

      link = StripeConnectService.create_account_link(
        artist,
        return_url: "#{request.base_url}/api/stripe/onboard/complete",
        refresh_url: "#{request.base_url}/api/stripe/onboard"
      )

      render json: { url: link.url }
    end

    # GET /api/stripe/onboard/complete
    # Checks the artist's Stripe account status and updates the local record.
    def onboard_complete
      artist = current_user.artist
      if StripeConnectService.account_active?(artist)
        artist.update!(stripe_connect_status: 'active')
        render json: { status: 'active' }
      else
        render json: { status: 'pending' }
      end
    end
  end
end
