class Artwork < ApplicationRecord
  belongs_to :artist
  has_many :artwork_images, dependent: :destroy
  has_many :artwork_colors, dependent: :destroy
  has_many :payments

  validates :title, presence: true, length: { maximum: 200 }
  validates :description, length: { maximum: 5000 }, allow_nil: true
  validates :medium, presence: true
  validates :year, presence: true, numericality: { only_integer: true, greater_than_or_equal_to: 1000, less_than_or_equal_to: ->(_) { Date.current.year } }
  validates :starting_price_cents, presence: true, numericality: { only_integer: true, greater_than: 0 }
  validates :status, inclusion: { in: %w[draft listed sold archived] }
  validates :auction_mode, inclusion: { in: %w[timed live_drop open_bidding fixed_price] }, allow_nil: true

  scope :listed, -> { where(status: "listed") }
  scope :visible, -> { joins(:artist).where(artists: { suspended: [false, nil] }) }
  scope :by_artist, ->(artist_id) { where(artist_id: artist_id) }
  scope :by_medium, ->(medium) { where(medium: medium) }
  scope :by_year_range, ->(start_year, end_year) { where(year: start_year..end_year) }
end
