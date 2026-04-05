class AddSuspendedToArtists < ActiveRecord::Migration[8.1]
  def change
    add_column :artists, :suspended, :boolean, default: false, null: false
  end
end
