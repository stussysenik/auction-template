# Automatically captures and releases escrowed payments after the hold period.
#
# Enqueued by the webhook handler when a PaymentIntent succeeds, with a delay
# of EscrowService::AUTO_RELEASE_DAYS (7 days). If the payment is still in
# 'authorized' status when this job runs, it captures the funds and releases
# them to the artist. Already-captured or cancelled payments are skipped.
class AutoReleaseJob < ApplicationJob
  queue_as :default

  def perform(payment_id)
    payment = Payment.find(payment_id)
    return unless payment.status == 'authorized'

    # Auto-capture and release after the escrow hold period
    if payment.created_at <= EscrowService::AUTO_RELEASE_DAYS.days.ago
      EscrowService.capture(payment)
      EscrowService.release_to_artist(payment)
    end
  end
end
