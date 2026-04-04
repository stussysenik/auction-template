class Payment < ApplicationRecord
  belongs_to :user
  belongs_to :artwork

  validates :amount_cents, presence: true, numericality: { only_integer: true, greater_than: 0 }
  validates :status, inclusion: { in: %w[pending authorized captured disputed payout_failed completed] }

  scope :completed, -> { where(status: "completed") }
  scope :for_artist, ->(artist_id) { joins(:artwork).where(artworks: { artist_id: artist_id }) }
end
