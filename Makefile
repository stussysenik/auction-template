.PHONY: up down setup test lint dev phoenix rails ui e2e

# === Docker Compose ===
up:
	docker-compose up -d

down:
	docker-compose down

# === Setup (local dev without Docker) ===
setup: setup-phoenix setup-rails setup-ui setup-e2e

setup-phoenix:
	cd services/phoenix && mix deps.get && mix ecto.setup

setup-rails:
	cd services/rails && bundle install && bin/rails db:setup

setup-ui:
	cd packages/ui && npm install

setup-e2e:
	cd e2e && npm install

# === Dev Servers (local) ===
dev:
	npm run dev

phoenix:
	cd services/phoenix && mix phx.server

rails:
	cd services/rails && bin/rails server -p 3000

ui:
	cd packages/ui && npm run dev

# === Test ===
test: test-phoenix test-rails test-ui test-e2e

test-phoenix:
	cd services/phoenix && mix test

test-rails:
	cd services/rails && bundle exec rspec

test-ui:
	cd packages/ui && npm test

test-e2e:
	cd e2e && npx playwright test

# === Lint ===
lint: lint-phoenix lint-rails lint-ui

lint-phoenix:
	cd services/phoenix && mix format --check-formatted

lint-rails:
	cd services/rails && bundle exec rubocop

lint-ui:
	cd packages/ui && npm run lint
