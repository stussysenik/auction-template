# Creates Stripe PaymentIntents for artwork purchases.
#
# Uses manual capture (capture_method: 'manual') to implement escrow:
#   - The buyer's card is authorized but not charged immediately
#   - The platform holds the authorization until fulfillment is confirmed
#   - EscrowService then captures the funds and releases to the artist
#
# transfer_data.destination routes the funds to the artist's connected account
# after the platform takes its fee.
class CheckoutService
  # Creates an authorized (not captured) PaymentIntent and records it locally.
  #
  # @param user [User] the buyer
  # @param artwork [Artwork] the artwork being purchased
  # @param amount_cents [Integer] total charge in the smallest currency unit
  # @param currency [String] ISO 4217 currency code (default: 'usd')
  # @return [Stripe::PaymentIntent] the created intent (client_secret used by frontend)
  # @raise [RuntimeError] if the artist hasn't completed Stripe onboarding
  def self.create_payment_intent(user:, artwork:, amount_cents:, currency: 'usd')
    artist = artwork.artist
    raise "Artist not onboarded" unless artist.stripe_connect_status == 'active'

    intent = Stripe::PaymentIntent.create(
      amount: amount_cents,
      currency: currency,
      capture_method: 'manual',  # escrow: authorize only
      transfer_data: {
        destination: artist.stripe_account_id
      },
      metadata: {
        artwork_id: artwork.id,
        user_id: user.id,
        artist_id: artist.id
      }
    )

    Payment.create!(
      user: user,
      artwork: artwork,
      amount_cents: amount_cents,
      currency: currency,
      stripe_payment_intent_id: intent.id,
      status: 'authorized'
    )

    intent
  end
end
