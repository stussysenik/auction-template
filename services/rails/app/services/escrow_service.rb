# Manages the escrow lifecycle for payments.
#
# Escrow flow:
#   1. Buyer's card is authorized (CheckoutService) — status: 'authorized'
#   2. Platform captures the charge (capture) — status: 'captured'
#   3. Funds are transferred to the artist minus platform fee (release_to_artist) — status: 'completed'
#
# If something goes wrong, the authorization can be cancelled (cancel) — status: 'disputed'
#
# Auto-release: after AUTO_RELEASE_DAYS, uncaptured payments are automatically
# captured and released via AutoReleaseJob.
class EscrowService
  AUTO_RELEASE_DAYS = 7

  # Captures a previously authorized PaymentIntent (moves money from buyer's card).
  #
  # @param payment [Payment] must be in 'authorized' status
  # @return [Boolean] true if capture succeeded
  def self.capture(payment)
    return false unless payment.status == 'authorized'

    Stripe::PaymentIntent.capture(payment.stripe_payment_intent_id)
    payment.update!(status: 'captured')
    true
  end

  # Transfers captured funds to the artist's Stripe account, minus the platform fee.
  #
  # @param payment [Payment] must be in 'captured' status
  # @return [Boolean] true if transfer succeeded
  def self.release_to_artist(payment)
    return false unless payment.status == 'captured'

    artist = payment.artwork.artist
    platform_fee = calculate_platform_fee(payment.amount_cents)

    transfer = Stripe::Transfer.create(
      amount: payment.amount_cents - platform_fee,
      currency: payment.currency,
      destination: artist.stripe_account_id,
      metadata: { payment_id: payment.id }
    )

    payment.update!(
      status: 'completed',
      platform_fee_cents: platform_fee,
      stripe_transfer_id: transfer.id
    )
    true
  end

  # Cancels an authorized (not yet captured) PaymentIntent.
  # Used for disputes or buyer cancellations before capture.
  #
  # @param payment [Payment] must be in 'authorized' status
  # @return [Boolean] true if cancellation succeeded
  def self.cancel(payment)
    return false unless payment.status == 'authorized'

    Stripe::PaymentIntent.cancel(payment.stripe_payment_intent_id)
    payment.update!(status: 'disputed')
    true
  end

  private

  # Calculates the platform's cut from a payment amount.
  # Configured via PLATFORM_FEE_PCT env var (e.g., "10" for 10%).
  #
  # @param amount_cents [Integer] the total payment amount
  # @return [Integer] the platform fee in cents, rounded to nearest cent
  def self.calculate_platform_fee(amount_cents)
    fee_pct = ENV.fetch('PLATFORM_FEE_PCT', '0').to_f
    (amount_cents * fee_pct / 100).round
  end
end
