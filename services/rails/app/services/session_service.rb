# Creates and verifies signed session cookies using HMAC-SHA256.
# The AUTH_SECRET env var is shared with the Phoenix app so both services
# can read/write the same session format.
class SessionService
  EXPIRY = 30.days

  # Build a signed cookie value containing user_id, role, and expiration.
  def self.create_cookie(user)
    payload = {
      user_id: user.id,
      role: user.role,
      exp: (Time.current + EXPIRY).to_i
    }
    verifier.generate(payload)
  end

  # Verify a signed cookie value. Returns the payload hash on success, nil on
  # failure (invalid signature or expired).
  def self.verify_cookie(cookie_value)
    payload = verifier.verify(cookie_value)
    return nil if payload["exp"] < Time.current.to_i
    payload
  rescue ActiveSupport::MessageVerifier::InvalidSignature
    nil
  end

  def self.verifier
    ActiveSupport::MessageVerifier.new(
      ENV.fetch("AUTH_SECRET"),
      digest: "SHA256",
      serializer: JSON
    )
  end
  private_class_method :verifier
end
