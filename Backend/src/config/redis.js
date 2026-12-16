const REDIS_URL = process.env.REDIS_URL || "redis://127.0.0.1:6379"

/**
 * Connection options for BullMQ (it creates its own ioredis clients from these).
 *
 * - The API side (queue producer) should fail fast when Redis is down, so a
 *   request gets a clear 503 instead of hanging.
 * - The worker side must keep retrying forever (BullMQ requires
 *   maxRetriesPerRequest: null for workers).
 */
function redisConnection({ forWorker = false } = {}) {
    const url = new URL(REDIS_URL)

    return {
        host: url.hostname,
        port: Number(url.port || 6379),
        username: url.username || undefined,
        password: url.password ? decodeURIComponent(url.password) : undefined,
        // rediss:// (e.g. Upstash) needs TLS
        tls: url.protocol === "rediss:" ? {} : undefined,
        maxRetriesPerRequest: forWorker ? null : 1,
        enableOfflineQueue: forWorker,
    }
}

module.exports = { redisConnection }
