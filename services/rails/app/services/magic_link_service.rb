# Generates and verifies one-time magic link tokens for passwordless authentication.
# Tokens are stored as SHA-256 hashes in the database; only the raw token is sent
# to the user (via email or dev response). Each token is single-use and expires
# after TOKEN_EXPIRY.
class MagicLinkService
  TOKEN_EXPIRY = 15.minutes

  # Generate a magic link token for the given user.
  # Returns the raw (unhashed) token to be embedded in the magic link URL.
  def self.generate(user)
    token = SecureRandom.urlsafe_base64(32)
    user.update!(
      magic_link_token: Digest::SHA256.hexdigest(token),
      magic_link_expires_at: Time.current + TOKEN_EXPIRY,
      magic_link_used: false
    )
    token
  end

  # Verify a raw token. Returns a hash with either { user: <User> } on success
  # or { error: :not_found | :expired | :used } on failure.
  def self.verify(token)
    hashed = Digest::SHA256.hexdigest(token)
    user = User.find_by(magic_link_token: hashed)

    return { error: :not_found } unless user
    return { error: :expired } if user.magic_link_expires_at < Time.current
    return { error: :used } if user.magic_link_used?

    user.update!(magic_link_used: true)
    { user: user }
  end
end
