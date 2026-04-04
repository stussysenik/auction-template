require "rails_helper"

RSpec.describe MagicLinkService, type: :service do
  let(:user) { User.create!(email: "test@example.com", role: "buyer") }

  describe ".generate" do
    it "returns a raw token string" do
      token = described_class.generate(user)
      expect(token).to be_a(String)
      expect(token.length).to be > 20
    end

    it "stores a hashed token on the user" do
      token = described_class.generate(user)
      user.reload
      expect(user.magic_link_token).to eq(Digest::SHA256.hexdigest(token))
    end

    it "sets expiration to 15 minutes from now" do
      freeze_time do
        described_class.generate(user)
        user.reload
        expect(user.magic_link_expires_at).to be_within(1.second).of(15.minutes.from_now)
      end
    end

    it "marks the token as unused" do
      user.update!(magic_link_used: true)
      described_class.generate(user)
      user.reload
      expect(user.magic_link_used).to be false
    end
  end

  describe ".verify" do
    it "succeeds with a valid, unexpired, unused token" do
      token = described_class.generate(user)
      result = described_class.verify(token)
      expect(result[:user]).to eq(user)
      expect(result[:error]).to be_nil
    end

    it "marks the token as used after successful verification" do
      token = described_class.generate(user)
      described_class.verify(token)
      user.reload
      expect(user.magic_link_used).to be true
    end

    it "fails with :not_found for an invalid token" do
      result = described_class.verify("bogus_token")
      expect(result[:error]).to eq(:not_found)
    end

    it "fails with :expired when token is past its expiry" do
      token = described_class.generate(user)
      travel_to 16.minutes.from_now do
        result = described_class.verify(token)
        expect(result[:error]).to eq(:expired)
      end
    end

    it "fails with :used when token has already been used (single-use)" do
      token = described_class.generate(user)
      described_class.verify(token) # first use
      result = described_class.verify(token)
      expect(result[:error]).to eq(:used)
    end
  end
end
