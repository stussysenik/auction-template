# Global Redis connection for pub/sub and caching.
# Uses REDIS_URL from environment (set in docker-compose.yml for container deploys).
REDIS = Redis.new(url: ENV.fetch("REDIS_URL", "redis://localhost:6379"))
