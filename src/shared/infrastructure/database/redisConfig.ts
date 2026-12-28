import { createClient } from "redis";
import env from "../envConfig.js";

const redisClient = createClient({
  url: env.REDIS_URL,

  socket: {
    connectTimeout: 5000,

    reconnectStrategy(retries) {
      if (retries > 10) {
        return new Error("Redis reconnect limit exceeded");
      }

      return Math.min(retries * 250, 3000);
    },
  },
});

redisClient.on("error", (error) => {
  console.error("Redis connection error:", error);
});

redisClient.on("ready", () => {
  console.info("Redis connection ready");
});

export default redisClient;
