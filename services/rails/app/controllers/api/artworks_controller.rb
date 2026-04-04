module Api
  class ArtworksController < ApplicationController
    before_action :authenticate_user!, except: [:index, :show]
    before_action :set_artwork, only: [:show, :update]

    # GET /api/artworks
    # Public listing with optional filters: status, medium, year_from, year_to, artist_id.
    def index
      artworks = Artwork.all

      artworks = artworks.by_artist(params[:artist_id]) if params[:artist_id].present?
      artworks = artworks.where(status: params[:status]) if params[:status].present?
      artworks = artworks.by_medium(params[:medium]) if params[:medium].present?

      if params[:year_from].present? || params[:year_to].present?
        year_from = params[:year_from].presence || 1000
        year_to = params[:year_to].presence || Date.current.year
        artworks = artworks.by_year_range(year_from.to_i, year_to.to_i)
      end

      artworks = artworks.includes(:artwork_images).order(created_at: :desc)

      render json: artworks.as_json(include: {
        artwork_images: { only: [:id, :url, :position, :alt_text] }
      })
    end

    # GET /api/artworks/:id
    # Public detail view with images and colors.
    def show
      render json: @artwork.as_json(include: {
        artwork_images: { only: [:id, :url, :position, :alt_text] },
        artwork_colors: { only: [:id, :hex, :lab_l, :lab_a, :lab_b, :coverage_pct, :sort_order] },
        artist: { only: [:id, :name, :nationality, :profile_image_url] }
      })
    end

    # POST /api/artworks
    # Only artists can create artworks, automatically scoped to their artist profile.
    def create
      require_artist!
      return if performed?

      artist = current_user.artist
      unless artist
        return render json: { error: "You must create an artist profile first" }, status: :unprocessable_entity
      end

      @artwork = artist.artworks.build(artwork_params)

      if @artwork.save
        create_nested_images if params[:artwork][:images].present?
        render json: @artwork.as_json(include: {
          artwork_images: { only: [:id, :url, :position, :alt_text] }
        }), status: :created
      else
        render json: { errors: @artwork.errors.full_messages }, status: :unprocessable_entity
      end
    end

    # PATCH /api/artworks/:id
    # Only the owning artist or an admin can update.
    def update
      authorize_artwork_owner!
      return if performed?

      if @artwork.update(artwork_params)
        render json: @artwork.as_json(include: {
          artwork_images: { only: [:id, :url, :position, :alt_text] }
        })
      else
        render json: { errors: @artwork.errors.full_messages }, status: :unprocessable_entity
      end
    end

    private

    def set_artwork
      @artwork = Artwork.find(params[:id])
    end

    def artwork_params
      params.require(:artwork).permit(
        :title, :description, :medium, :year, :dimensions,
        :starting_price_cents, :currency, :status, :auction_mode
      )
    end

    def authorize_artwork_owner!
      unless current_user&.artist_id == @artwork.artist_id || current_user&.admin?
        render json: { error: "Forbidden" }, status: :forbidden
      end
    end

    def create_nested_images
      params[:artwork][:images].each_with_index do |image_params, index|
        @artwork.artwork_images.create!(
          url: image_params[:url],
          position: image_params[:position] || index,
          alt_text: image_params[:alt_text]
        )
      end
    end
  end
end
