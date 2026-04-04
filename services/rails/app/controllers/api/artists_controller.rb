module Api
  class ArtistsController < ApplicationController
    before_action :authenticate_user!, except: [:index, :show]
    before_action :set_artist, only: [:show, :update]

    # GET /api/artists
    # Public listing of all artists.
    def index
      @artists = Artist.all
      render json: @artists
    end

    # GET /api/artists/:id
    # Public artist profile with a summary of their artworks.
    def show
      render json: @artist.as_json(
        include: {
          artworks: { only: [:id, :title, :status, :starting_price_cents] }
        }
      )
    end

    # POST /api/artists
    # Creates an artist profile and promotes the current user to the artist role.
    def create
      @artist = Artist.new(artist_params)
      if @artist.save
        current_user.update!(role: "artist", artist: @artist)
        render json: @artist, status: :created
      else
        render json: { errors: @artist.errors.full_messages }, status: :unprocessable_entity
      end
    end

    # PATCH /api/artists/:id
    # Only the owning artist or an admin can update.
    def update
      authorize_artist!
      return if performed?

      if @artist.update(artist_params)
        render json: @artist
      else
        render json: { errors: @artist.errors.full_messages }, status: :unprocessable_entity
      end
    end

    private

    def set_artist
      @artist = Artist.find(params[:id])
    end

    def artist_params
      params.require(:artist).permit(:name, :bio, :nationality, :profile_image_url)
    end

    def authorize_artist!
      unless current_user&.artist == @artist || current_user&.admin?
        render json: { error: "Forbidden" }, status: :forbidden
      end
    end
  end
end
