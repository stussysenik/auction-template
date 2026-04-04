# Handles passwordless magic-link authentication.
#
# Flow:
#   1. POST /auth/login  — client sends { email: "..." }
#   2. Server generates a magic link token (in dev mode, returns it in the response)
#   3. GET /auth/verify?token=... — verifies the token, sets a session cookie
#   4. GET /auth/me — returns the current user (requires auth)
#   5. DELETE /auth/logout — clears the session cookie
class AuthController < ApplicationController
  before_action :authenticate_user!, only: %i[me logout]

  # POST /auth/login
  # Accepts { email: "user@example.com" }
  # Finds or creates the user, generates a magic link token.
  # In development, returns the raw token for easy testing (no email needed).
  def login
    email = params[:email]&.downcase&.strip
    return render json: { error: "Email is required" }, status: :unprocessable_entity if email.blank?

    user = User.find_or_create_by!(email: email)
    token = MagicLinkService.generate(user)

    response_body = { message: "Magic link sent" }
    response_body[:token] = token if Rails.env.development? || Rails.env.test?

    render json: response_body, status: :ok
  end

  # GET /auth/verify?token=...
  # Verifies the magic link token. On success, sets a signed session cookie
  # and returns the user data.
  def verify
    token = params[:token]
    return render json: { error: "Token is required" }, status: :unprocessable_entity if token.blank?

    result = MagicLinkService.verify(token)

    if result[:error]
      error_messages = {
        not_found: "Invalid token",
        expired: "Token has expired",
        used: "Token has already been used"
      }
      return render json: { error: error_messages[result[:error]] }, status: :unauthorized
    end

    user = result[:user]
    cookie_value = SessionService.create_cookie(user)

    cookies.signed[:auction_session] = {
      value: cookie_value,
      httponly: true,
      secure: Rails.env.production?,
      same_site: :lax,
      expires: 30.days.from_now
    }

    render json: {
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      },
      token: cookie_value
    }, status: :ok
  end

  # GET /auth/me
  # Returns the current authenticated user's data.
  def me
    render json: {
      user: {
        id: current_user.id,
        email: current_user.email,
        role: current_user.role
      }
    }, status: :ok
  end

  # DELETE /auth/logout
  # Clears the session cookie.
  def logout
    cookies.delete(:auction_session)
    render json: { message: "Logged out" }, status: :ok
  end
end
