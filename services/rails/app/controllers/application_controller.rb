class ApplicationController < ActionController::API
  include ActionController::Cookies
  include Authenticatable
  include Authorizable
end
