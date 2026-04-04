class User < ApplicationRecord
  belongs_to :artist, optional: true
  has_many :payments

  validates :email, presence: true, uniqueness: true, format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :role, inclusion: { in: %w[buyer artist admin] }

  enum :role, { buyer: "buyer", artist: "artist", admin: "admin" }
end
