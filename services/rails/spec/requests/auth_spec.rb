require "rails_helper"

RSpec.describe "Auth endpoints", type: :request do
  around do |example|
    ClimateControl.modify(AUTH_SECRET: "test-secret-key-for-specs") do
      example.run
    end
  end

  describe "POST /auth/login" do
    it "creates a new user if one does not exist" do
      expect {
        post "/auth/login", params: { email: "new@example.com" }
      }.to change(User, :count).by(1)

      expect(response).to have_http_status(:ok)
      body = JSON.parse(response.body)
      expect(body["message"]).to eq("Magic link sent")
    end

    it "returns a token in test/dev mode" do
      post "/auth/login", params: { email: "dev@example.com" }
      body = JSON.parse(response.body)
      expect(body["token"]).to be_present
    end

    it "finds an existing user by email" do
      User.create!(email: "existing@example.com", role: "buyer")

      expect {
        post "/auth/login", params: { email: "existing@example.com" }
      }.not_to change(User, :count)

      expect(response).to have_http_status(:ok)
    end

    it "normalizes email to lowercase" do
      post "/auth/login", params: { email: "TEST@EXAMPLE.COM" }
      expect(User.last.email).to eq("test@example.com")
    end

    it "returns 422 when email is missing" do
      post "/auth/login", params: {}
      expect(response).to have_http_status(:unprocessable_entity)
    end
  end

  describe "GET /auth/verify" do
    let(:user) { User.create!(email: "verify@example.com", role: "buyer") }

    it "verifies a valid token and returns user data" do
      token = MagicLinkService.generate(user)

      get "/auth/verify", params: { token: token }

      expect(response).to have_http_status(:ok)
      body = JSON.parse(response.body)
      expect(body["user"]["id"]).to eq(user.id)
      expect(body["user"]["email"]).to eq("verify@example.com")
      expect(body["user"]["role"]).to eq("buyer")
    end

    it "sets a session cookie on success" do
      token = MagicLinkService.generate(user)

      get "/auth/verify", params: { token: token }

      expect(response.cookies["auction_session"]).to be_present
    end

    it "returns a Bearer token value in the response body" do
      token = MagicLinkService.generate(user)

      get "/auth/verify", params: { token: token }

      body = JSON.parse(response.body)
      expect(body["token"]).to be_present
    end

    it "returns 401 for an expired token" do
      token = MagicLinkService.generate(user)

      travel_to 16.minutes.from_now do
        get "/auth/verify", params: { token: token }
        expect(response).to have_http_status(:unauthorized)
        body = JSON.parse(response.body)
        expect(body["error"]).to eq("Token has expired")
      end
    end

    it "returns 401 for a reused token (single-use)" do
      token = MagicLinkService.generate(user)

      get "/auth/verify", params: { token: token }
      expect(response).to have_http_status(:ok)

      get "/auth/verify", params: { token: token }
      expect(response).to have_http_status(:unauthorized)
      body = JSON.parse(response.body)
      expect(body["error"]).to eq("Token has already been used")
    end

    it "returns 401 for an invalid token" do
      get "/auth/verify", params: { token: "bogus" }
      expect(response).to have_http_status(:unauthorized)
    end

    it "returns 422 when token is missing" do
      get "/auth/verify", params: {}
      expect(response).to have_http_status(:unprocessable_entity)
    end
  end

  describe "GET /auth/me" do
    let(:user) { User.create!(email: "me@example.com", role: "artist") }

    it "returns user data when authenticated via Bearer header" do
      cookie_value = SessionService.create_cookie(user)

      get "/auth/me", headers: { "Authorization" => "Bearer #{cookie_value}" }

      expect(response).to have_http_status(:ok)
      body = JSON.parse(response.body)
      expect(body["user"]["email"]).to eq("me@example.com")
      expect(body["user"]["role"]).to eq("artist")
    end

    it "returns 401 when not authenticated" do
      get "/auth/me"
      expect(response).to have_http_status(:unauthorized)
    end

    it "returns 401 with an invalid Bearer token" do
      get "/auth/me", headers: { "Authorization" => "Bearer garbage" }
      expect(response).to have_http_status(:unauthorized)
    end
  end

  describe "DELETE /auth/logout" do
    let(:user) { User.create!(email: "logout@example.com", role: "buyer") }

    it "clears the session and returns success" do
      cookie_value = SessionService.create_cookie(user)

      delete "/auth/logout", headers: { "Authorization" => "Bearer #{cookie_value}" }

      expect(response).to have_http_status(:ok)
      body = JSON.parse(response.body)
      expect(body["message"]).to eq("Logged out")
    end

    it "returns 401 when not authenticated" do
      delete "/auth/logout"
      expect(response).to have_http_status(:unauthorized)
    end
  end

  describe "Role-based authorization" do
    # We test the Authorizable concern indirectly by confirming that
    # the helpers work correctly when invoked by a controller.
    # Since we don't have admin-only routes yet, we test the concern
    # behavior via the auth/me endpoint and role checks.

    it "buyer can access their own auth/me" do
      buyer = User.create!(email: "buyer@example.com", role: "buyer")
      cookie = SessionService.create_cookie(buyer)

      get "/auth/me", headers: { "Authorization" => "Bearer #{cookie}" }
      expect(response).to have_http_status(:ok)
      expect(JSON.parse(response.body)["user"]["role"]).to eq("buyer")
    end

    it "artist can access their own auth/me" do
      artist = User.create!(email: "artist@example.com", role: "artist")
      cookie = SessionService.create_cookie(artist)

      get "/auth/me", headers: { "Authorization" => "Bearer #{cookie}" }
      expect(response).to have_http_status(:ok)
      expect(JSON.parse(response.body)["user"]["role"]).to eq("artist")
    end

    it "admin can access their own auth/me" do
      admin = User.create!(email: "admin@example.com", role: "admin")
      cookie = SessionService.create_cookie(admin)

      get "/auth/me", headers: { "Authorization" => "Bearer #{cookie}" }
      expect(response).to have_http_status(:ok)
      expect(JSON.parse(response.body)["user"]["role"]).to eq("admin")
    end
  end
end
