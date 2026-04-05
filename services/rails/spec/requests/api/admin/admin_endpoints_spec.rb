require "rails_helper"

# ---------------------------------------------------------------------------
# Admin Endpoints — Request Specs
#
# Covers all four resource groups exposed under /api/admin:
#   • GET  /api/admin/stats
#   • GET  /api/admin/artists          PATCH …/suspend  PATCH …/unsuspend
#   • GET  /api/admin/artworks         POST  …/force_archive
#   • GET  /api/admin/users            PATCH …/role
#
# Auth strategy mirrors the rest of the test suite: ClimateControl sets
# AUTH_SECRET, and `auth_headers(user)` from spec/support/auth_helpers.rb
# mints a valid session token for the given User record.
#
# Non-admin access is tested via a regular artist user — every admin endpoint
# must return 403 for any role other than "admin".
# ---------------------------------------------------------------------------

RSpec.describe "Api::Admin endpoints", type: :request do
  around do |example|
    ClimateControl.modify(AUTH_SECRET: "test-secret-key-for-specs") do
      example.run
    end
  end

  # ── Shared factories ──────────────────────────────────────────────────────

  let(:admin_user) do
    User.create!(email: "admin@example.com", role: "admin")
  end

  let(:artist) do
    Artist.create!(name: "Test Artist", nationality: "US", stripe_connect_status: "pending")
  end

  let(:artist_user) do
    User.create!(email: "artist@example.com", role: "artist", artist: artist)
  end

  let(:buyer_user) do
    User.create!(email: "buyer@example.com", role: "buyer")
  end

  # ── Helpers ───────────────────────────────────────────────────────────────

  # Returns the JSON body of the last response, parsed into a Ruby object.
  def json
    JSON.parse(response.body)
  end

  # =========================================================================
  # 1. Stats — GET /api/admin/stats
  # =========================================================================
  describe "GET /api/admin/stats" do
    context "as admin" do
      before do
        # Seed one of each key entity so counts are non-zero.
        artist  # creates Artist + artist_user via let
        artist_user
        Artwork.create!(
          title: "Seeded Artwork",
          medium: "Oil",
          year: 2024,
          starting_price_cents: 50_000,
          auction_mode: "timed",
          status: "listed",
          artist: artist
        )
      end

      it "returns 200 with the five expected stat keys" do
        get "/api/admin/stats", headers: auth_headers(admin_user)

        expect(response).to have_http_status(:ok)
        expect(json.keys).to contain_exactly(
          "total_artists",
          "total_artworks",
          "active_auctions",
          "total_revenue_cents",
          "total_users"
        )
      end

      it "reflects accurate model counts" do
        get "/api/admin/stats", headers: auth_headers(admin_user)

        expect(json["total_artists"]).to eq(Artist.count)
        expect(json["total_artworks"]).to eq(Artwork.count)
        expect(json["total_users"]).to   eq(User.count)
      end

      it "returns numeric values for every stat" do
        get "/api/admin/stats", headers: auth_headers(admin_user)

        %w[total_artists total_artworks active_auctions total_revenue_cents total_users].each do |key|
          expect(json[key]).to be_a(Numeric), "expected #{key} to be numeric"
        end
      end
    end

    context "as non-admin" do
      it "returns 403 for an artist user" do
        get "/api/admin/stats", headers: auth_headers(artist_user)
        expect(response).to have_http_status(:forbidden)
      end

      it "returns 403 for a buyer user" do
        get "/api/admin/stats", headers: auth_headers(buyer_user)
        expect(response).to have_http_status(:forbidden)
      end

      it "returns 403 when unauthenticated (require_admin! returns forbidden for missing sessions)" do
        get "/api/admin/stats"
        expect(response).to have_http_status(:forbidden)
      end
    end
  end

  # =========================================================================
  # 2. Artists — GET /api/admin/artists
  #              PATCH /api/admin/artists/:id/suspend
  #              PATCH /api/admin/artists/:id/unsuspend
  # =========================================================================
  describe "Artists admin endpoints" do
    # ── GET /api/admin/artists ───────────────────────────────────────────────

    describe "GET /api/admin/artists" do
      before { artist_user } # trigger artist + artist_user creation

      context "as admin" do
        it "returns 200 with an array of artist objects" do
          get "/api/admin/artists", headers: auth_headers(admin_user)

          expect(response).to have_http_status(:ok)
          expect(json).to be_an(Array)
        end

        it "includes the seeded artist in the response" do
          get "/api/admin/artists", headers: auth_headers(admin_user)

          names = json.map { |a| a["name"] }
          expect(names).to include("Test Artist")
        end

        it "includes the expected keys for each artist" do
          get "/api/admin/artists", headers: auth_headers(admin_user)

          expected_keys = %w[id name nationality artworks_count stripe_connect_status suspended created_at]
          json.each do |a|
            expect(a.keys).to include(*expected_keys)
          end
        end

        it "includes artworks_count as a non-negative integer" do
          Artwork.create!(
            title: "Test Work",
            medium: "Acrylic",
            year: 2023,
            starting_price_cents: 10_000,
            status: "draft",
            artist: artist
          )

          get "/api/admin/artists", headers: auth_headers(admin_user)

          target = json.find { |a| a["id"] == artist.id }
          expect(target["artworks_count"]).to eq(1)
        end
      end

      context "as non-admin" do
        it "returns 403 for an artist user" do
          get "/api/admin/artists", headers: auth_headers(artist_user)
          expect(response).to have_http_status(:forbidden)
        end

        it "returns 403 when unauthenticated (require_admin! returns forbidden for missing sessions)" do
          get "/api/admin/artists"
          expect(response).to have_http_status(:forbidden)
        end
      end
    end

    # ── PATCH /api/admin/artists/:id/suspend ────────────────────────────────

    describe "PATCH /api/admin/artists/:id/suspend" do
      context "as admin" do
        it "returns 200 and sets suspended to true" do
          patch "/api/admin/artists/#{artist.id}/suspend", headers: auth_headers(admin_user)

          expect(response).to have_http_status(:ok)
          expect(json["id"]).to eq(artist.id)
          expect(json["suspended"]).to be(true)
        end

        it "persists the suspended flag in the database" do
          patch "/api/admin/artists/#{artist.id}/suspend", headers: auth_headers(admin_user)

          expect(artist.reload.suspended).to be(true)
        end

        it "is idempotent — suspending an already-suspended artist stays suspended" do
          artist.update!(suspended: true)

          patch "/api/admin/artists/#{artist.id}/suspend", headers: auth_headers(admin_user)

          expect(response).to have_http_status(:ok)
          expect(json["suspended"]).to be(true)
        end
      end

      context "as non-admin" do
        it "returns 403 for an artist user" do
          patch "/api/admin/artists/#{artist.id}/suspend", headers: auth_headers(artist_user)
          expect(response).to have_http_status(:forbidden)
        end

        it "returns 403 when unauthenticated (require_admin! returns forbidden for missing sessions)" do
          patch "/api/admin/artists/#{artist.id}/suspend"
          expect(response).to have_http_status(:forbidden)
        end
      end
    end

    # ── PATCH /api/admin/artists/:id/unsuspend ──────────────────────────────

    describe "PATCH /api/admin/artists/:id/unsuspend" do
      before { artist.update!(suspended: true) }

      context "as admin" do
        it "returns 200 and sets suspended to false" do
          patch "/api/admin/artists/#{artist.id}/unsuspend", headers: auth_headers(admin_user)

          expect(response).to have_http_status(:ok)
          expect(json["id"]).to eq(artist.id)
          expect(json["suspended"]).to be(false)
        end

        it "persists the unsuspended flag in the database" do
          patch "/api/admin/artists/#{artist.id}/unsuspend", headers: auth_headers(admin_user)

          expect(artist.reload.suspended).to be(false)
        end

        it "toggles back: suspend then unsuspend round-trips correctly" do
          # Start with suspended=true (set in before block), then unsuspend
          patch "/api/admin/artists/#{artist.id}/unsuspend", headers: auth_headers(admin_user)
          expect(artist.reload.suspended).to be(false)

          # Re-suspend and verify
          patch "/api/admin/artists/#{artist.id}/suspend", headers: auth_headers(admin_user)
          expect(artist.reload.suspended).to be(true)
        end
      end

      context "as non-admin" do
        it "returns 403 for an artist user" do
          patch "/api/admin/artists/#{artist.id}/unsuspend", headers: auth_headers(artist_user)
          expect(response).to have_http_status(:forbidden)
        end

        it "returns 403 when unauthenticated (require_admin! returns forbidden for missing sessions)" do
          patch "/api/admin/artists/#{artist.id}/unsuspend"
          expect(response).to have_http_status(:forbidden)
        end
      end
    end
  end

  # =========================================================================
  # 3. Artworks — GET /api/admin/artworks
  #               POST /api/admin/artworks/:id/force_archive
  # =========================================================================
  describe "Artworks admin endpoints" do
    let!(:draft_artwork) do
      Artwork.create!(
        title: "Admin Draft",
        medium: "Ink",
        year: 2024,
        starting_price_cents: 20_000,
        auction_mode: "timed",
        status: "draft",
        artist: artist
      )
    end

    let!(:listed_artwork) do
      Artwork.create!(
        title: "Admin Listed",
        medium: "Watercolour",
        year: 2023,
        starting_price_cents: 60_000,
        auction_mode: "open_bidding",
        status: "listed",
        artist: artist
      )
    end

    # ── GET /api/admin/artworks ──────────────────────────────────────────────

    describe "GET /api/admin/artworks" do
      context "as admin" do
        it "returns 200 with an array" do
          get "/api/admin/artworks", headers: auth_headers(admin_user)

          expect(response).to have_http_status(:ok)
          expect(json).to be_an(Array)
        end

        it "returns all artworks regardless of status by default" do
          get "/api/admin/artworks", headers: auth_headers(admin_user)

          titles = json.map { |a| a["title"] }
          expect(titles).to include("Admin Draft", "Admin Listed")
        end

        it "includes the expected keys for each artwork" do
          get "/api/admin/artworks", headers: auth_headers(admin_user)

          expected_keys = %w[id title artist_name status auction_mode starting_price_cents created_at]
          json.each do |a|
            expect(a.keys).to include(*expected_keys)
          end
        end

        it "includes the artist name for each artwork" do
          get "/api/admin/artworks", headers: auth_headers(admin_user)

          target = json.find { |a| a["title"] == "Admin Draft" }
          expect(target["artist_name"]).to eq("Test Artist")
        end

        it "filters by status when the status param is provided" do
          get "/api/admin/artworks", params: { status: "draft" }, headers: auth_headers(admin_user)

          statuses = json.map { |a| a["status"] }.uniq
          expect(statuses).to eq(["draft"])
        end

        it "filters to listed artworks when status=listed" do
          get "/api/admin/artworks", params: { status: "listed" }, headers: auth_headers(admin_user)

          titles = json.map { |a| a["title"] }
          expect(titles).to include("Admin Listed")
          expect(titles).not_to include("Admin Draft")
        end
      end

      context "as non-admin" do
        it "returns 403 for an artist user" do
          get "/api/admin/artworks", headers: auth_headers(artist_user)
          expect(response).to have_http_status(:forbidden)
        end

        it "returns 403 when unauthenticated (require_admin! returns forbidden for missing sessions)" do
          get "/api/admin/artworks"
          expect(response).to have_http_status(:forbidden)
        end
      end
    end

    # ── POST /api/admin/artworks/:id/force_archive ──────────────────────────

    describe "POST /api/admin/artworks/:id/force_archive" do
      context "as admin" do
        it "returns 200 and sets the status to archived" do
          post "/api/admin/artworks/#{draft_artwork.id}/force_archive",
               headers: auth_headers(admin_user)

          expect(response).to have_http_status(:ok)
          expect(json["id"]).to eq(draft_artwork.id)
          expect(json["status"]).to eq("archived")
        end

        it "persists the archived status in the database" do
          post "/api/admin/artworks/#{draft_artwork.id}/force_archive",
               headers: auth_headers(admin_user)

          expect(draft_artwork.reload.status).to eq("archived")
        end

        it "archives a listed artwork (bypasses the normal archive restriction)" do
          post "/api/admin/artworks/#{listed_artwork.id}/force_archive",
               headers: auth_headers(admin_user)

          expect(response).to have_http_status(:ok)
          expect(json["status"]).to eq("archived")
          expect(listed_artwork.reload.status).to eq("archived")
        end

        it "is idempotent — force-archiving an already-archived artwork stays archived" do
          draft_artwork.update!(status: "archived")

          post "/api/admin/artworks/#{draft_artwork.id}/force_archive",
               headers: auth_headers(admin_user)

          expect(response).to have_http_status(:ok)
          expect(json["status"]).to eq("archived")
        end
      end

      context "as non-admin" do
        it "returns 403 for an artist user" do
          post "/api/admin/artworks/#{draft_artwork.id}/force_archive",
               headers: auth_headers(artist_user)
          expect(response).to have_http_status(:forbidden)
        end

        it "returns 403 when unauthenticated (require_admin! returns forbidden for missing sessions)" do
          post "/api/admin/artworks/#{draft_artwork.id}/force_archive"
          expect(response).to have_http_status(:forbidden)
        end
      end
    end
  end

  # =========================================================================
  # 4. Users — GET /api/admin/users
  #            PATCH /api/admin/users/:id/role
  # =========================================================================
  describe "Users admin endpoints" do
    # ── GET /api/admin/users ─────────────────────────────────────────────────

    describe "GET /api/admin/users" do
      before { artist_user; buyer_user } # ensure records exist

      context "as admin" do
        it "returns 200 with an array of user objects" do
          get "/api/admin/users", headers: auth_headers(admin_user)

          expect(response).to have_http_status(:ok)
          expect(json).to be_an(Array)
        end

        it "includes all users in the response" do
          get "/api/admin/users", headers: auth_headers(admin_user)

          emails = json.map { |u| u["email"] }
          expect(emails).to include("admin@example.com", "artist@example.com", "buyer@example.com")
        end

        it "includes the expected keys for each user" do
          get "/api/admin/users", headers: auth_headers(admin_user)

          expected_keys = %w[id email role artist_id created_at]
          json.each do |u|
            expect(u.keys).to include(*expected_keys)
          end
        end

        it "does not expose sensitive fields like password" do
          get "/api/admin/users", headers: auth_headers(admin_user)

          json.each do |u|
            expect(u.keys).not_to include("password", "password_digest", "magic_link_token")
          end
        end
      end

      context "as non-admin" do
        it "returns 403 for an artist user" do
          get "/api/admin/users", headers: auth_headers(artist_user)
          expect(response).to have_http_status(:forbidden)
        end

        it "returns 403 for a buyer user" do
          get "/api/admin/users", headers: auth_headers(buyer_user)
          expect(response).to have_http_status(:forbidden)
        end

        it "returns 403 when unauthenticated (require_admin! returns forbidden for missing sessions)" do
          get "/api/admin/users"
          expect(response).to have_http_status(:forbidden)
        end
      end
    end

    # ── PATCH /api/admin/users/:id/role ─────────────────────────────────────

    describe "PATCH /api/admin/users/:id/role" do
      context "as admin" do
        it "returns 200 and updates the user role" do
          patch "/api/admin/users/#{buyer_user.id}/role",
                params: { role: "artist" },
                headers: auth_headers(admin_user)

          expect(response).to have_http_status(:ok)
          expect(json["id"]).to eq(buyer_user.id)
          expect(json["role"]).to eq("artist")
        end

        it "persists the new role in the database" do
          patch "/api/admin/users/#{buyer_user.id}/role",
                params: { role: "admin" },
                headers: auth_headers(admin_user)

          expect(buyer_user.reload.role).to eq("admin")
        end

        it "can promote a buyer to admin" do
          patch "/api/admin/users/#{buyer_user.id}/role",
                params: { role: "admin" },
                headers: auth_headers(admin_user)

          expect(response).to have_http_status(:ok)
          expect(json["role"]).to eq("admin")
        end

        it "can demote an admin to buyer" do
          # Create a second admin so we don't lock ourselves out
          second_admin = User.create!(email: "admin2@example.com", role: "admin")

          patch "/api/admin/users/#{second_admin.id}/role",
                params: { role: "buyer" },
                headers: auth_headers(admin_user)

          expect(response).to have_http_status(:ok)
          expect(json["role"]).to eq("buyer")
        end

        it "returns 422 for an invalid role" do
          patch "/api/admin/users/#{buyer_user.id}/role",
                params: { role: "superuser" },
                headers: auth_headers(admin_user)

          expect(response).to have_http_status(:unprocessable_entity)
          expect(json["error"]).to match(/invalid role/i)
        end

        it "returns 422 for a blank role" do
          patch "/api/admin/users/#{buyer_user.id}/role",
                params: { role: "" },
                headers: auth_headers(admin_user)

          expect(response).to have_http_status(:unprocessable_entity)
        end

        it "returns 422 for a nil role param" do
          patch "/api/admin/users/#{buyer_user.id}/role",
                params: { role: nil },
                headers: auth_headers(admin_user)

          expect(response).to have_http_status(:unprocessable_entity)
        end
      end

      context "as non-admin" do
        it "returns 403 for an artist user" do
          patch "/api/admin/users/#{buyer_user.id}/role",
                params: { role: "admin" },
                headers: auth_headers(artist_user)
          expect(response).to have_http_status(:forbidden)
        end

        it "returns 403 when unauthenticated (require_admin! returns forbidden for missing sessions)" do
          patch "/api/admin/users/#{buyer_user.id}/role",
                params: { role: "admin" }
          expect(response).to have_http_status(:forbidden)
        end
      end
    end
  end
end
