module Api
  class ArtworkImagesController < ApplicationController
    before_action :authenticate_user!
    before_action :set_artwork

    # POST /api/artworks/:artwork_id/images
    # Adds an image to an artwork. Only the owning artist or an admin can add images.
    def create
      authorize_artwork_owner!
      return if performed?

      image = @artwork.artwork_images.build(image_params)
      if image.save
        render json: image, status: :created
      else
        render json: { errors: image.errors.full_messages }, status: :unprocessable_entity
      end
    end

    # DELETE /api/artworks/:artwork_id/images/:id
    # Removes an image from an artwork. Only the owning artist or an admin can remove images.
    def destroy
      authorize_artwork_owner!
      return if performed?

      image = @artwork.artwork_images.find(params[:id])
      image.destroy!
      head :no_content
    end

    private

    def set_artwork
      @artwork = Artwork.find(params[:artwork_id])
    end

    def image_params
      params.require(:image).permit(:url, :position, :alt_text)
    end

    def authorize_artwork_owner!
      unless current_user&.artist_id == @artwork.artist_id || current_user&.admin?
        render json: { error: "Forbidden" }, status: :forbidden
      end
    end
  end
end
