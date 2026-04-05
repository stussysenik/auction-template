class ArtworkImage < ApplicationRecord
  belongs_to :artwork

  validates :url, presence: true, format: { with: /\Ahttps?:\/\/.+/i, message: "must be a valid HTTP(S) URL" }
  validates :position, presence: true, numericality: { only_integer: true, greater_than_or_equal_to: 0 }

  default_scope { order(position: :asc) }
end
