Rails.application.routes.draw do
  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "health#show", as: :rails_health_check

  # Auth routes (magic link passwordless authentication)
  post "auth/login", to: "auth#login"
  get "auth/verify", to: "auth#verify"
  get "auth/me", to: "auth#me"
  delete "auth/logout", to: "auth#logout"

  # API namespace for artist management, artworks, and dashboard
  namespace :api do
    resources :artists, only: [:index, :show, :create, :update]
    resources :artworks, only: [:index, :show, :create, :update] do
      member do
        post :publish
        post :archive
      end
      resources :images, controller: "artwork_images", only: [:create, :destroy]
    end
    get "artworks/:artwork_id/colors", to: "colors#show", as: :artwork_colors
    get "dashboard", to: "dashboard#show"

    # Stripe Connect onboarding for artists
    post "stripe/onboard", to: "stripe#onboard"
    get "stripe/onboard/complete", to: "stripe#onboard_complete"

    # Stripe webhook receiver (no auth — verified by signature)
    post "webhooks/stripe", to: "webhooks#stripe"

    # Payment history for buyers and artists
    resources :payments, only: [:index, :show]

    namespace :admin do
      get "stats", to: "stats#show"
      resources :artists, only: [:index] do
        member do
          patch :suspend
          patch :unsuspend
        end
      end
      resources :artworks, only: [:index] do
        member do
          post :force_archive
        end
      end
      resources :auctions, only: [:index]
      resources :users, only: [:index] do
        member do
          patch :role
        end
      end
    end
  end
end
