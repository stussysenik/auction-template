# Receives and processes Stripe webhook events.
#
# Stripe sends webhooks for payment lifecycle events. This controller:
#   - Verifies the webhook signature to prevent spoofing
#   - Routes events to the appropriate handler
#   - Returns 200 OK to acknowledge receipt (Stripe retries on non-2xx)
#
# Handled events:
#   - payment_intent.succeeded   — schedules auto-release after escrow period
#   - payment_intent.payment_failed — marks payment as disputed
#   - account.updated            — updates artist's Stripe Connect status
#   - charge.dispute.created     — cancels the authorization
module Api
  class WebhooksController < ApplicationController
    skip_before_action :verify_authenticity_token, raise: false

    # POST /api/webhooks/stripe
    def stripe
      payload = request.body.read
      sig_header = request.env['HTTP_STRIPE_SIGNATURE']
      endpoint_secret = ENV.fetch('STRIPE_WEBHOOK_SECRET', '')

      begin
        event = Stripe::Webhook.construct_event(payload, sig_header, endpoint_secret)
      rescue JSON::ParserError, Stripe::SignatureVerificationError
        return head :bad_request
      end

      case event.type
      when 'payment_intent.succeeded'
        handle_payment_succeeded(event.data.object)
      when 'payment_intent.payment_failed'
        handle_payment_failed(event.data.object)
      when 'account.updated'
        handle_account_updated(event.data.object)
      when 'charge.dispute.created'
        handle_dispute(event.data.object)
      end

      head :ok
    end

    private

    def handle_payment_succeeded(intent)
      payment = Payment.find_by(stripe_payment_intent_id: intent.id)
      return unless payment
      # Schedule auto-release after the escrow hold period
      AutoReleaseJob.set(wait: EscrowService::AUTO_RELEASE_DAYS.days).perform_later(payment.id)
    end

    def handle_payment_failed(intent)
      payment = Payment.find_by(stripe_payment_intent_id: intent.id)
      return unless payment
      payment.update!(status: 'disputed')
    end

    def handle_account_updated(account)
      artist = Artist.find_by(stripe_account_id: account.id)
      return unless artist
      if account.charges_enabled && account.payouts_enabled
        artist.update!(stripe_connect_status: 'active')
      end
    end

    def handle_dispute(dispute)
      payment = Payment.find_by(stripe_payment_intent_id: dispute.payment_intent)
      return unless payment
      EscrowService.cancel(payment)
    end
  end
end
