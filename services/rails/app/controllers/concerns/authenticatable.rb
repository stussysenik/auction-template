# Provides current_user and authenticate_user! for controllers.
# Reads the session from either a signed cookie or an Authorization Bearer header,
# then verifies it via SessionService.
module Authenticatable
  extend ActiveSupport::Concern

  private

  def current_user
    @current_user ||= authenticate_user
  end

  def authenticate_user!
    render json: { error: "Unauthorized" }, status: :unauthorized unless current_user
  end

  def authenticate_user
    cookie = cookies.signed[:auction_session] || request.headers["Authorization"]&.delete_prefix("Bearer ")
    return nil unless cookie

    payload = SessionService.verify_cookie(cookie)
    return nil unless payload

    User.find_by(id: payload["user_id"])
  end
end
