class CreateArtworks < ActiveRecord::Migration[8.1]
  def change
    create_table :artworks do |t|
      t.string :title, null: false, limit: 200
      t.text :description
      t.string :medium, null: false
      t.integer :year, null: false
      t.string :dimensions  # "120x80" cm format
      t.integer :starting_price_cents, null: false  # in cents
      t.string :currency, default: 'USD', limit: 3
      t.references :artist, null: false, foreign_key: true
      t.string :status, default: 'draft'  # draft, listed, sold, archived
      t.string :auction_mode  # timed, live_drop, open_bidding, fixed_price
      t.timestamps
    end
    add_index :artworks, :status
    add_index :artworks, :auction_mode
    add_index :artworks, [:artist_id, :status]
  end
end
