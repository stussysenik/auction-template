# === Build Stage ===
FROM node:22-slim AS builder

WORKDIR /app

COPY packages/ui/package.json packages/ui/package-lock.json ./
RUN npm install

COPY packages/ui/ .
RUN npm run build

# === Runtime Stage ===
FROM node:22-slim AS runtime

WORKDIR /app

RUN npm install -g serve

COPY --from=builder /app/dist ./dist

EXPOSE 8080

CMD serve -s dist -l tcp://0.0.0.0:${PORT:-8080}
