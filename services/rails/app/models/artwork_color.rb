class ArtworkColor < ApplicationRecord
  belongs_to :artwork

  validates :hex, presence: true, length: { is: 7 }, format: { with: /\A#[0-9A-Fa-f]{6}\z/ }
  validates :lab_l, presence: true, numericality: { greater_than_or_equal_to: 0, less_than_or_equal_to: 100 }
  validates :lab_a, :lab_b, presence: true
  validates :coverage_pct, presence: true, numericality: { greater_than_or_equal_to: 0, less_than_or_equal_to: 100 }
  validates :sort_order, presence: true, numericality: { only_integer: true, in: 1..32 }

  default_scope { order(sort_order: :asc) }
end
