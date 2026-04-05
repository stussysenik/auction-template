module Api
  class ArtworksController < ApplicationController
    before_action :authenticate_user!, except: [:index, :show]
    before_action :set_artwork, only: [:show, :update, :publish, :archive]

    # GET /api/artworks
    # Public listing with optional filters: status, medium, year_from, year_to, artist_id.
    # When artist_id is present and matches the authenticated user's artist, all statuses
    # are returned (owner view). Otherwise only listed artworks are visible.
    def index
      owner_view = params[:artist_id].present? &&
                   current_user&.artist_id == params[:artist_id].to_i

      artworks = owner_view ? Artwork.by_artist(params[:artist_id]) : Artwork.visible.listed

      artworks = artworks.by_artist(params[:artist_id]) if params[:artist_id].present? && !owner_view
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
      @artwork.status = "draft"

      if @artwork.save
        create_nested_images if params[:artwork][:images].present?
        render json: @artwork.as_json(include: {
          artwork_images: { only: [:id, :url, :position, :alt_text] }
        }), status: :created
      else
        render json: { errors: @artwork.errors.full_messages }, status: :unprocessable_entity
      end
    end

    # POST /api/artworks/:id/publish
    # Transitions an artwork from draft to listed. Validates required fields,
    # at least one image, and that auction_mode is set. Only the owning artist
    # may publish. Emits an artwork:listed event to Redis on success.
    def publish
      authorize_artwork_owner!
      return if performed?

      unless @artwork.status == "draft"
        return render json: { error: "Only draft artworks can be published" }, status: :unprocessable_entity
      end

      errors = publish_validation_errors
      unless errors.empty?
        return render json: { errors: errors }, status: :unprocessable_entity
      end

      @artwork.update!(status: "listed")

      REDIS.publish("auction:events", {
        type: "artwork:listed",
        artwork_id: @artwork.id,
        artist_id: @artwork.artist_id
      }.to_json)

      render json: @artwork.as_json(include: {
        artwork_images: { only: [:id, :url, :position, :alt_text] }
      })
    end

    # POST /api/artworks/:id/archive
    # Transitions an artwork from listed to archived. Only the owning artist may archive.
    def archive
      authorize_artwork_owner!
      return if performed?

      unless @artwork.status == "listed"
        return render json: { error: "Only listed artworks can be archived" }, status: :unprocessable_entity
      end

      @artwork.update!(status: "archived")

      render json: @artwork.as_json(include: {
        artwork_images: { only: [:id, :url, :position, :alt_text] }
      })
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
        :starting_price_cents, :currency, :auction_mode
      )
    end

    def authorize_artwork_owner!
      unless current_user&.artist_id == @artwork.artist_id || current_user&.admin?
        render json: { error: "Forbidden" }, status: :forbidden
      end
    end

    def publish_validation_errors
      errors = []
      errors << "Artwork must have at least one image" if @artwork.artwork_images.empty?
      %w[title medium year dimensions starting_price_cents].each do |field|
        errors << "#{field.humanize} is required" if @artwork.send(field).blank?
      end
      errors << "Auction mode must be set" if @artwork.auction_mode.blank?
      errors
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
