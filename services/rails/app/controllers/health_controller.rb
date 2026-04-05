# Custom health check controller that verifies both app boot and DB connectivity.
#
# Replaces the default Rails::HealthController to give load balancers and
# uptime monitors confidence that the app can actually serve requests
# (not just that the Ruby process started).
class HealthController < ActionController::Base
  def show
    ActiveRecord::Base.connection.execute("SELECT 1")
    render json: { status: "ok" }, status: :ok
  rescue => e
    render json: { status: "error", message: e.message }, status: :service_unavailable
  end
end
