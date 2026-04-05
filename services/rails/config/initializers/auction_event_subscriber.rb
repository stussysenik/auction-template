# Start the auction event subscriber in a background thread.
# Only start in server mode (not console, rake tasks, etc.) to avoid
# blocking interactive sessions or one-off commands.
if defined?(Rails::Server) || ENV["START_SUBSCRIBER"] == "true"
  Rails.application.config.after_initialize do
    AuctionEventSubscriber.start
    Rails.logger.info("AuctionEventSubscriber started")
  end
end
