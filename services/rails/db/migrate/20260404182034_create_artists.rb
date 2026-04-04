class CreateArtists < ActiveRecord::Migration[8.1]
  def change
    create_table :artists do |t|
      t.string :name, null: false
      t.text :bio
      t.string :nationality, null: false, limit: 2  # ISO 3166-1 alpha-2
      t.string :profile_image_url
      t.string :stripe_account_id
      t.string :stripe_connect_status, default: 'pending'
      t.timestamps
    end
    add_index :artists, :stripe_account_id, unique: true
  end
end
