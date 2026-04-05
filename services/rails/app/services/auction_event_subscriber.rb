# Subscribes to Redis pub/sub channel for auction lifecycle events.
#
# The Elixir auction engine publishes events (bid confirmed, state changed,
# auction ended) to the "auction:events" Redis channel. This subscriber
# runs in a background thread and dispatches each event to the appropriate
# handler — enabling Rails to react to auction outcomes (e.g., trigger
# payment flows when an auction ends).
#
# Architecture:
#   Elixir (auction engine) --publish--> Redis --subscribe--> Rails (this class)
#
# The subscriber auto-reconnects on crash with a 5-second backoff.
class AuctionEventSubscriber
  CHANNEL = "auction:events"

  # Spawns a background thread that blocks on Redis SUBSCRIBE.
  # Safe to call at boot — the thread runs independently of request processing.
  def self.start
    Thread.new do
      redis = Redis.new(url: ENV.fetch("REDIS_URL", "redis://localhost:6379"))
      redis.subscribe(CHANNEL) do |on|
        on.message do |_channel, message|
          handle_event(JSON.parse(message))
        rescue JSON::ParserError => e
          Rails.logger.error("Failed to parse auction event: #{e.message}")
        rescue => e
          Rails.logger.error("Error handling auction event: #{e.message}")
        end
      end
    rescue => e
      Rails.logger.error("AuctionEventSubscriber crashed: #{e.message}")
      sleep 5
      retry
    end
  end

  # Routes an event hash to the correct handler based on its "type" field.
  def self.handle_event(event)
    case event["type"]
    when "auction:ended"
      handle_auction_ended(event)
    when "auction:state_changed"
      handle_state_changed(event)
    when "bid:confirmed"
      handle_bid_confirmed(event)
    else
      Rails.logger.warn("Unknown auction event type: #{event['type']}")
    end
  end

  # Handles auction completion. When a winner exists, this is where we would
  # trigger the CheckoutService to create a Stripe PaymentIntent.
  #
  # The auction_auctions table links auction_id -> artwork_id, so full
  # payment wiring requires that lookup. For now we log and leave a TODO.
  def self.handle_auction_ended(event)
    return unless event["winner_id"] && event["final_price_cents"]

    Rails.logger.info(
      "Auction #{event['auction_id']} ended. " \
      "Winner: #{event['winner_id']}, Price: #{event['final_price_cents']}"
    )

    # TODO: Wire to CheckoutService when auction->artwork mapping is available
    # user = User.find_by(id: event["winner_id"])
    # auction = AuctionAuction.find(event["auction_id"])
    # CheckoutService.new.create_payment_intent(user: user, artwork: auction.artwork, amount_cents: event["final_price_cents"])
  end

  # Logs auction state transitions (e.g., draft -> active -> ended).
  def self.handle_state_changed(event)
    Rails.logger.info(
      "Auction #{event['auction_id']} state changed: #{event['from']} -> #{event['to']}"
    )
  end

  # Logs confirmed bids for auditing and potential notification triggers.
  def self.handle_bid_confirmed(event)
    Rails.logger.info(
      "Bid confirmed on auction #{event['auction_id']}: " \
      "#{event['amount_cents']} cents by user #{event['user_id']}"
    )
  end
end
