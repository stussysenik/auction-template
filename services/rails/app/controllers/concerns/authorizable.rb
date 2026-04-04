# Provides role-based authorization helpers for controllers.
# Depends on Authenticatable#current_user being available.
module Authorizable
  extend ActiveSupport::Concern

  private

  def require_role(*roles)
    unless current_user && roles.map(&:to_s).include?(current_user.role)
      render json: { error: "Forbidden" }, status: :forbidden
    end
  end

  def require_artist!
    require_role(:artist, :admin)
  end

  def require_admin!
    require_role(:admin)
  end
end
