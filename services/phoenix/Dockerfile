# Single-stage build to avoid GLIBC mismatch between builder and runtime
FROM elixir:1.18 AS app

RUN apt-get update -y && \
    apt-get install -y build-essential git curl && \
    apt-get clean && rm -rf /var/lib/apt/lists/*

ENV MIX_ENV=prod

WORKDIR /app

# Install hex + rebar
RUN mix local.hex --force && mix local.rebar --force

# Install dependencies
COPY services/phoenix/mix.exs services/phoenix/mix.lock ./
RUN mix deps.get --only prod
RUN mix deps.compile

# Copy source
COPY services/phoenix/config config
COPY services/phoenix/lib lib
COPY services/phoenix/priv priv

# Compile and build release
RUN mix compile
RUN mix release

ENV PHX_HOST=localhost
ENV PORT=4000

EXPOSE 4000

CMD ["_build/prod/rel/auction/bin/auction", "start"]
