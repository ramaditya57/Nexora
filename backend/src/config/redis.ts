import { createClient } from "redis";
import { ENV } from "./env";
import logger from "../utils/logger";

// Prepare Redis client
export const redisClient = createClient({
  socket: {
    host: ENV.REDIS_HOST,
    port: ENV.REDIS_PORT ? Number(ENV.REDIS_PORT) : 18832, 
  },
  username: ENV.REDIS_USERNAME,
  password: ENV.REDIS_PASSWORD,
  // tls: ENV.REDIS_TLS === "true" ? {} : undefined, // uncomment if using TLS
});

redisClient.on("connect", () => logger.info("✅ Connected to Redis"));
redisClient.on("error", (err) => logger.error("Redis error", err));

// Connect to Redis
(async () => {
  try {
    await redisClient.connect();
    logger.info("✅ Redis client connected successfully");
  } catch (err) {
    logger.error("❌ Redis connection failed", err);
  }
})();
