import Redis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

const redisUrl = process.env.UPSTASH_REDIS_URL;

export const redis = redisUrl
  ? new Redis(redisUrl, {
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      retryStrategy(times) {
        if (times > 3) return null; // stop retrying after 3 attempts
        return Math.min(times * 200, 1000);
      },
    })
  : {
      get: async () => null,
      set: async () => null,
      del: async () => null,
      keys: async () => [],
      on: () => {},
    };

if (redisUrl && typeof redis.on === "function") {
  redis.on("error", (err) => {
    console.warn("[Redis] Non-fatal connection warning:", err.message);
  });
}
