# Configures the Stripe Ruby SDK with the platform's secret key.
# In production, set STRIPE_SECRET_KEY via environment variable.
# The placeholder key is intentionally invalid to prevent accidental live charges.
Stripe.api_key = ENV.fetch('STRIPE_SECRET_KEY', 'sk_test_placeholder')
