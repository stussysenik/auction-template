# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_04_05_011200) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "artists", force: :cascade do |t|
    t.text "bio"
    t.datetime "created_at", null: false
    t.string "name", null: false
    t.string "nationality", limit: 2, null: false
    t.string "profile_image_url"
    t.string "stripe_account_id"
    t.string "stripe_connect_status", default: "pending"
    t.boolean "suspended", default: false, null: false
    t.datetime "updated_at", null: false
    t.index ["stripe_account_id"], name: "index_artists_on_stripe_account_id", unique: true
  end

  create_table "artwork_colors", force: :cascade do |t|
    t.bigint "artwork_id", null: false
    t.float "coverage_pct", null: false
    t.datetime "created_at", null: false
    t.string "hex", limit: 7, null: false
    t.float "lab_a", null: false
    t.float "lab_b", null: false
    t.float "lab_l", null: false
    t.integer "sort_order", null: false
    t.datetime "updated_at", null: false
    t.index ["artwork_id", "sort_order"], name: "index_artwork_colors_on_artwork_id_and_sort_order", unique: true
    t.index ["artwork_id"], name: "index_artwork_colors_on_artwork_id"
  end

  create_table "artwork_images", force: :cascade do |t|
    t.string "alt_text"
    t.bigint "artwork_id", null: false
    t.datetime "created_at", null: false
    t.integer "position", default: 0, null: false
    t.datetime "updated_at", null: false
    t.string "url", null: false
    t.index ["artwork_id", "position"], name: "index_artwork_images_on_artwork_id_and_position"
    t.index ["artwork_id"], name: "index_artwork_images_on_artwork_id"
  end

  create_table "artworks", force: :cascade do |t|
    t.bigint "artist_id", null: false
    t.string "auction_mode"
    t.datetime "created_at", null: false
    t.string "currency", limit: 3, default: "USD"
    t.text "description"
    t.string "dimensions"
    t.string "medium", null: false
    t.integer "starting_price_cents", null: false
    t.string "status", default: "draft"
    t.string "title", limit: 200, null: false
    t.datetime "updated_at", null: false
    t.integer "year", null: false
    t.index ["artist_id", "status"], name: "index_artworks_on_artist_id_and_status"
    t.index ["artist_id"], name: "index_artworks_on_artist_id"
    t.index ["auction_mode"], name: "index_artworks_on_auction_mode"
    t.index ["status"], name: "index_artworks_on_status"
  end

  create_table "auction_auctions", force: :cascade do |t|
    t.integer "anti_snipe_extension_seconds", default: 120
    t.integer "anti_snipe_seconds", default: 30
    t.bigint "artist_id", null: false
    t.bigint "artwork_id", null: false
    t.string "currency", limit: 3, default: "USD"
    t.integer "current_price_cents"
    t.integer "duration_minutes"
    t.datetime "ends_at", precision: 0
    t.datetime "inserted_at", precision: 0, null: false
    t.integer "inventory_count"
    t.integer "min_bid_increment_cents", default: 100
    t.string "mode", limit: 255, null: false
    t.integer "starting_price_cents", null: false
    t.datetime "starts_at", precision: 0
    t.string "status", limit: 255, default: "draft", null: false
    t.datetime "updated_at", precision: 0, null: false
    t.index ["artist_id"], name: "auction_auctions_artist_id_index"
    t.index ["artwork_id"], name: "auction_auctions_artwork_id_index"
    t.index ["status"], name: "auction_auctions_status_index"
  end

  create_table "auction_bids", force: :cascade do |t|
    t.integer "amount_cents", null: false
    t.bigint "auction_id", null: false
    t.string "currency", limit: 3, default: "USD"
    t.datetime "inserted_at", precision: 0, null: false
    t.string "status", limit: 255, default: "active"
    t.datetime "updated_at", precision: 0, null: false
    t.integer "user_id", null: false
    t.index ["auction_id", "amount_cents"], name: "auction_bids_auction_id_amount_cents_index"
    t.index ["auction_id"], name: "auction_bids_auction_id_index"
    t.index ["user_id"], name: "auction_bids_user_id_index"
  end

  create_table "auction_events", force: :cascade do |t|
    t.integer "actor_id"
    t.bigint "auction_id", null: false
    t.string "event_type", limit: 255, null: false
    t.datetime "inserted_at", precision: 0, null: false
    t.jsonb "metadata", default: {}
    t.index ["auction_id"], name: "auction_events_auction_id_index"
    t.index ["event_type"], name: "auction_events_event_type_index"
  end

  create_table "auction_watchers", force: :cascade do |t|
    t.bigint "auction_id", null: false
    t.datetime "inserted_at", precision: 0, null: false
    t.integer "user_id", null: false
    t.index ["auction_id", "user_id"], name: "auction_watchers_auction_id_user_id_index", unique: true
  end

  create_table "ecto_schema_migrations", primary_key: "version", id: :bigint, default: nil, force: :cascade do |t|
    t.datetime "inserted_at", precision: 0
  end

  create_table "payments", force: :cascade do |t|
    t.integer "amount_cents", null: false
    t.bigint "artwork_id", null: false
    t.datetime "created_at", null: false
    t.string "currency", limit: 3, default: "USD"
    t.integer "platform_fee_cents", default: 0
    t.string "status", default: "pending"
    t.string "stripe_payment_intent_id"
    t.string "stripe_transfer_id"
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["artwork_id"], name: "index_payments_on_artwork_id"
    t.index ["status"], name: "index_payments_on_status"
    t.index ["stripe_payment_intent_id"], name: "index_payments_on_stripe_payment_intent_id", unique: true
    t.index ["user_id"], name: "index_payments_on_user_id"
  end

  create_table "users", force: :cascade do |t|
    t.bigint "artist_id"
    t.datetime "created_at", null: false
    t.string "email", null: false
    t.datetime "magic_link_expires_at"
    t.string "magic_link_token"
    t.boolean "magic_link_used", default: false
    t.string "role", default: "buyer", null: false
    t.datetime "updated_at", null: false
    t.index ["artist_id"], name: "index_users_on_artist_id"
    t.index ["email"], name: "index_users_on_email", unique: true
    t.index ["magic_link_token"], name: "index_users_on_magic_link_token", unique: true
  end

  add_foreign_key "artwork_colors", "artworks"
  add_foreign_key "artwork_images", "artworks"
  add_foreign_key "artworks", "artists"
  add_foreign_key "auction_auctions", "artists", name: "auction_auctions_artist_id_fkey"
  add_foreign_key "auction_auctions", "artworks", name: "auction_auctions_artwork_id_fkey"
  add_foreign_key "auction_bids", "auction_auctions", column: "auction_id", name: "auction_bids_auction_id_fkey", on_delete: :cascade
  add_foreign_key "auction_events", "auction_auctions", column: "auction_id", name: "auction_events_auction_id_fkey", on_delete: :cascade
  add_foreign_key "auction_watchers", "auction_auctions", column: "auction_id", name: "auction_watchers_auction_id_fkey", on_delete: :cascade
  add_foreign_key "payments", "artworks"
  add_foreign_key "payments", "users"
  add_foreign_key "users", "artists"
end
