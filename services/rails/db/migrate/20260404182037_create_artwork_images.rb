class CreateArtworkImages < ActiveRecord::Migration[8.1]
  def change
    create_table :artwork_images do |t|
      t.references :artwork, null: false, foreign_key: true
      t.string :url, null: false
      t.integer :position, null: false, default: 0
      t.string :alt_text
      t.timestamps
    end
    add_index :artwork_images, [:artwork_id, :position]
  end
end
