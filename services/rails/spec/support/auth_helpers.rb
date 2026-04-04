# Provides authentication helpers for request specs.
# Generates a valid session token for the given user so controllers
# see them as logged in via the Authorization header.
module AuthHelpers
  def auth_headers(user)
    token = SessionService.create_cookie(user)
    { "Authorization" => "Bearer #{token}" }
  end
end

RSpec.configure do |config|
  config.include AuthHelpers, type: :request
end
