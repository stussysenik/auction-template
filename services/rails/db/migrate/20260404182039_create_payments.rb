class CreatePayments < ActiveRecord::Migration[8.1]
  def change
    create_table :payments do |t|
      t.references :user, null: false, foreign_key: true
      t.references :artwork, null: false, foreign_key: true
      t.integer :amount_cents, null: false
      t.string :currency, default: 'USD', limit: 3
      t.string :stripe_payment_intent_id
      t.string :status, default: 'pending'  # pending, authorized, captured, disputed, payout_failed, completed
      t.integer :platform_fee_cents, default: 0
      t.string :stripe_transfer_id
      t.timestamps
    end
    add_index :payments, :stripe_payment_intent_id, unique: true
    add_index :payments, :status
  end
end
