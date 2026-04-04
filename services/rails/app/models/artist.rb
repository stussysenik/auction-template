class Artist < ApplicationRecord
  has_one :user
  has_many :artworks

  validates :name, presence: true
  validates :nationality, presence: true, length: { is: 2 }
  validates :stripe_connect_status, inclusion: { in: %w[pending active restricted] }
end
