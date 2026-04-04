class CreateUsers < ActiveRecord::Migration[8.1]
  def change
    create_table :users do |t|
      t.string :email, null: false
      t.string :magic_link_token
      t.datetime :magic_link_expires_at
      t.boolean :magic_link_used, default: false
      t.string :role, null: false, default: 'buyer'  # buyer, artist, admin
      t.references :artist, foreign_key: true, null: true
      t.timestamps
    end
    add_index :users, :email, unique: true
    add_index :users, :magic_link_token, unique: true
  end
end
