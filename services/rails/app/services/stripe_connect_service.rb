# Manages Stripe Connect Express accounts for artists.
#
# Stripe Connect enables the platform to process payments on behalf of artists,
# routing funds to their connected accounts after deducting the platform fee.
#
# Flow:
#   1. create_account  — provisions a Stripe Express account for the artist
#   2. create_account_link — generates an onboarding URL for the artist to complete KYC
#   3. account_active? — checks whether the artist can receive charges and payouts
class StripeConnectService
  # Creates a Stripe Express account tied to the given artist.
  # Sets the artist's stripe_account_id and marks connect status as 'pending'.
  #
  # @param artist [Artist] must have a nationality (ISO 3166-1 alpha-2) and an associated user
  # @return [Stripe::Account] the newly created Stripe account object
  def self.create_account(artist)
    account = Stripe::Account.create(
      type: 'express',
      country: artist.nationality,
      email: artist.user&.email,
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true }
      }
    )
    artist.update!(stripe_account_id: account.id, stripe_connect_status: 'pending')
    account
  end

  # Generates a Stripe-hosted onboarding link for an artist's Express account.
  # The artist must already have a stripe_account_id.
  #
  # @param artist [Artist] with a valid stripe_account_id
  # @param return_url [String] where Stripe redirects after onboarding completes
  # @param refresh_url [String] where Stripe redirects if the link expires
  # @return [Stripe::AccountLink] contains the .url to redirect the artist to
  def self.create_account_link(artist, return_url:, refresh_url:)
    Stripe::AccountLink.create(
      account: artist.stripe_account_id,
      refresh_url: refresh_url,
      return_url: return_url,
      type: 'account_onboarding'
    )
  end

  # Checks whether an artist's Stripe account can accept charges and send payouts.
  #
  # @param artist [Artist]
  # @return [Boolean] true if charges_enabled AND payouts_enabled
  def self.account_active?(artist)
    return false unless artist.stripe_account_id
    account = Stripe::Account.retrieve(artist.stripe_account_id)
    account.charges_enabled && account.payouts_enabled
  end
end
