require "rails_helper"

RSpec.describe SessionService, type: :service do
  let(:user) { User.create!(email: "session@example.com", role: "buyer") }

  around do |example|
    ClimateControl.modify(AUTH_SECRET: "test-secret-key-for-specs") do
      example.run
    end
  end

  describe ".create_cookie" do
    it "returns a signed string" do
      cookie = described_class.create_cookie(user)
      expect(cookie).to be_a(String)
      expect(cookie).not_to be_empty
    end

    it "encodes user_id, role, and expiration in the payload" do
      freeze_time do
        cookie = described_class.create_cookie(user)
        payload = described_class.verify_cookie(cookie)
        expect(payload["user_id"]).to eq(user.id)
        expect(payload["role"]).to eq("buyer")
        expect(payload["exp"]).to eq((Time.current + 30.days).to_i)
      end
    end
  end

  describe ".verify_cookie" do
    it "returns the payload for a valid cookie" do
      cookie = described_class.create_cookie(user)
      payload = described_class.verify_cookie(cookie)
      expect(payload["user_id"]).to eq(user.id)
    end

    it "returns nil for a tampered cookie" do
      cookie = described_class.create_cookie(user)
      tampered = cookie + "tampered"
      expect(described_class.verify_cookie(tampered)).to be_nil
    end

    it "returns nil for an expired cookie" do
      cookie = described_class.create_cookie(user)
      travel_to 31.days.from_now do
        expect(described_class.verify_cookie(cookie)).to be_nil
      end
    end

    it "returns nil for a completely invalid value" do
      expect(described_class.verify_cookie("garbage")).to be_nil
    end
  end
end
