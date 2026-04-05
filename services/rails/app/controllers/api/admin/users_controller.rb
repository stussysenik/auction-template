module Api
  module Admin
    class UsersController < ApplicationController
      before_action :require_admin!
      before_action :set_user, only: [:role]

      VALID_ROLES = %w[buyer artist admin].freeze

      # GET /api/admin/users
      # Paginated list of all users.
      def index
        page = (params[:page] || 1).to_i
        per_page = (params[:per_page] || 25).to_i

        users = User.order(created_at: :desc).page(page).per(per_page)

        render json: users.map { |u|
          {
            id: u.id,
            email: u.email,
            role: u.role,
            artist_id: u.artist_id,
            created_at: u.created_at
          }
        }
      end

      # PATCH /api/admin/users/:id/role
      # Updates a user's role. Returns 422 on invalid role.
      def role
        new_role = params[:role]

        unless VALID_ROLES.include?(new_role)
          return render json: { error: "Invalid role. Must be one of: #{VALID_ROLES.join(', ')}" },
                        status: :unprocessable_entity
        end

        @user.update!(role: new_role)
        render json: { id: @user.id, role: @user.role }
      end

      private

      def set_user
        @user = User.find(params[:id])
      end
    end
  end
end
