require "rails_helper"

# Test Authorizable via a lightweight anonymous controller that exposes
# endpoints gated by role. This validates that buyers cannot hit admin/artist
# routes and that artists can access artist-gated routes.
RSpec.describe Authorizable, type: :controller do
  around do |example|
    ClimateControl.modify(AUTH_SECRET: "test-secret-key-for-specs") do
      example.run
    end
  end

  # Build a throwaway controller with three actions gated by role
  controller(ApplicationController) do
    before_action :authenticate_user!

    def admin_action
      require_admin!
      render json: { ok: true } unless performed?
    end

    def artist_action
      require_artist!
      render json: { ok: true } unless performed?
    end

    def buyer_action
      render json: { ok: true }
    end
  end

  before do
    routes.draw do
      get "admin_action"  => "anonymous#admin_action"
      get "artist_action" => "anonymous#artist_action"
      get "buyer_action"  => "anonymous#buyer_action"
    end
  end

  def sign_in_as(user)
    request.headers["Authorization"] = "Bearer #{SessionService.create_cookie(user)}"
  end

  describe "require_admin!" do
    it "allows admin users" do
      admin = User.create!(email: "admin@example.com", role: "admin")
      sign_in_as(admin)
      get :admin_action
      expect(response).to have_http_status(:ok)
    end

    it "forbids artist users" do
      artist = User.create!(email: "artist@example.com", role: "artist")
      sign_in_as(artist)
      get :admin_action
      expect(response).to have_http_status(:forbidden)
    end

    it "forbids buyer users" do
      buyer = User.create!(email: "buyer@example.com", role: "buyer")
      sign_in_as(buyer)
      get :admin_action
      expect(response).to have_http_status(:forbidden)
    end
  end

  describe "require_artist!" do
    it "allows artist users" do
      artist = User.create!(email: "artist2@example.com", role: "artist")
      sign_in_as(artist)
      get :artist_action
      expect(response).to have_http_status(:ok)
    end

    it "allows admin users (admin can do anything)" do
      admin = User.create!(email: "admin2@example.com", role: "admin")
      sign_in_as(admin)
      get :artist_action
      expect(response).to have_http_status(:ok)
    end

    it "forbids buyer users from artist routes" do
      buyer = User.create!(email: "buyer2@example.com", role: "buyer")
      sign_in_as(buyer)
      get :artist_action
      expect(response).to have_http_status(:forbidden)
    end
  end
end
