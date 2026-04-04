class CreateArtworkColors < ActiveRecord::Migration[8.1]
  def change
    create_table :artwork_colors do |t|
      t.references :artwork, null: false, foreign_key: true
      t.string :hex, null: false, limit: 7  # #RRGGBB
      t.float :lab_l, null: false  # L* 0-100
      t.float :lab_a, null: false  # a* -128 to 127
      t.float :lab_b, null: false  # b* -128 to 127
      t.float :coverage_pct, null: false  # 0-100
      t.integer :sort_order, null: false  # 1-32
      t.timestamps
    end
    add_index :artwork_colors, [:artwork_id, :sort_order], unique: true
  end
end
