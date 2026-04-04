require "rails_helper"

RSpec.describe "Stripe Webhooks", type: :request do
  around do |example|
    ClimateControl.modify(
      AUTH_SECRET: "test-secret-key-for-specs",
      STRIPE_WEBHOOK_SECRET: "whsec_test_secret"
    ) do
      example.run
    end
  end

  let(:artist) do
    Artist.create!(
      name: "Webhook Artist",
      nationality: "US",
      stripe_account_id: "acct_webhook_123",
      stripe_connect_status: "active"
    )
  end

  let(:user) { User.create!(email: "webhook-buyer@example.com", role: "buyer") }

  let(:artwork) do
    Artwork.create!(
      artist: artist,
      title: "Webhook Artwork",
      medium: "Digital",
      year: 2024,
      starting_price_cents: 15_000,
      status: "listed"
    )
  end

  let(:payment) do
    Payment.create!(
      user: user,
      artwork: artwork,
      amount_cents: 15_000,
      currency: "usd",
      stripe_payment_intent_id: "pi_webhook_test",
      status: "authorized"
    )
  end

  def post_webhook(event_type, data_object)
    event = {
      id: "evt_test_#{SecureRandom.hex(8)}",
      type: event_type,
      data: { object: data_object }
    }

    payload = event.to_json

    # Stub Stripe::Webhook.construct_event to bypass signature verification in tests
    allow(Stripe::Webhook).to receive(:construct_event).and_return(
      Stripe::Event.construct_from(event)
    )

    post "/api/webhooks/stripe",
      params: payload,
      headers: {
        "CONTENT_TYPE" => "application/json",
        "HTTP_STRIPE_SIGNATURE" => "t=12345,v1=fakesig"
      }
  end

  describe "POST /api/webhooks/stripe" do
    context "payment_intent.succeeded" do
      it "schedules an AutoReleaseJob for the payment" do
        payment # ensure payment exists

        expect {
          post_webhook("payment_intent.succeeded", { id: "pi_webhook_test" })
        }.to have_enqueued_job(AutoReleaseJob)
          .with(payment.id)

        expect(response).to have_http_status(:ok)
      end

      it "does nothing if payment is not found" do
        expect {
          post_webhook("payment_intent.succeeded", { id: "pi_nonexistent" })
        }.not_to have_enqueued_job(AutoReleaseJob)

        expect(response).to have_http_status(:ok)
      end
    end

    context "payment_intent.payment_failed" do
      it "marks the payment as disputed" do
        payment # ensure payment exists

        post_webhook("payment_intent.payment_failed", { id: "pi_webhook_test" })

        expect(response).to have_http_status(:ok)
        expect(payment.reload.status).to eq("disputed")
      end
    end

    context "account.updated" do
      it "activates the artist when charges and payouts are enabled" do
        artist.update!(stripe_connect_status: "pending")

        post_webhook("account.updated", {
          id: "acct_webhook_123",
          charges_enabled: true,
          payouts_enabled: true
        })

        expect(response).to have_http_status(:ok)
        expect(artist.reload.stripe_connect_status).to eq("active")
      end

      it "does not activate when charges are disabled" do
        artist.update!(stripe_connect_status: "pending")

        post_webhook("account.updated", {
          id: "acct_webhook_123",
          charges_enabled: false,
          payouts_enabled: true
        })

        expect(response).to have_http_status(:ok)
        expect(artist.reload.stripe_connect_status).to eq("pending")
      end
    end

    context "charge.dispute.created" do
      it "cancels the payment authorization" do
        payment # ensure payment exists

        expect(Stripe::PaymentIntent).to receive(:cancel).with("pi_webhook_test")

        post_webhook("charge.dispute.created", {
          id: "dp_test_123",
          payment_intent: "pi_webhook_test"
        })

        expect(response).to have_http_status(:ok)
        expect(payment.reload.status).to eq("disputed")
      end
    end

    context "invalid webhook" do
      it "returns 400 for invalid signature" do
        allow(Stripe::Webhook).to receive(:construct_event).and_raise(
          Stripe::SignatureVerificationError.new("invalid", "sig")
        )

        post "/api/webhooks/stripe",
          params: '{}',
          headers: {
            "CONTENT_TYPE" => "application/json",
            "HTTP_STRIPE_SIGNATURE" => "bad_sig"
          }

        expect(response).to have_http_status(:bad_request)
      end

      it "returns 400 for malformed JSON" do
        allow(Stripe::Webhook).to receive(:construct_event).and_raise(JSON::ParserError)

        post "/api/webhooks/stripe",
          params: "not json",
          headers: {
            "CONTENT_TYPE" => "application/json",
            "HTTP_STRIPE_SIGNATURE" => "t=12345,v1=fakesig"
          }

        expect(response).to have_http_status(:bad_request)
      end
    end
  end
end
