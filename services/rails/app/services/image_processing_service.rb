# Stub service for image processing. Will be wired up to ActiveStorage
# and the image_processing gem once file uploads are integrated.
class ImageProcessingService
  VARIANTS = {
    thumb: { resize_to_fill: [400, 400] },
    small: { resize_to_limit: [320, nil] },
    medium: { resize_to_limit: [640, nil] },
    large: { resize_to_limit: [1024, nil] },
    full: { resize_to_limit: [1920, nil] }
  }.freeze

  # Processes an image at the given path and returns variant URLs.
  # Currently a no-op that returns the original path.
  def self.process(image_path)
    # TODO: Implement with ActiveStorage + ImageProcessing gem
    # For now, return the original path
    { url: image_path, variants: {} }
  end
end
