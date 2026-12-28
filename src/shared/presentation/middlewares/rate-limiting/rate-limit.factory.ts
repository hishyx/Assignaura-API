import { rateLimit } from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import type { Request } from "express";

import redisClient from "../../../infrastructure/database/redisConfig.js";

interface RateLimitOptions {
  windowMs: number;
  limit: number;
  prefix: string;
  keyGenerator?: (req: Request) => string;
}

export function createRateLimiter({
  windowMs,
  limit,
  prefix,
  keyGenerator,
}: RateLimitOptions) {
  return rateLimit({
    windowMs,
    limit,

    ...(keyGenerator ? { keyGenerator } : {}),

    standardHeaders: "draft-8",
    legacyHeaders: false,

    store: new RedisStore({
      prefix: `assignaura:ratelimit:${prefix}:`,
      sendCommand: (...args: string[]) => redisClient.sendCommand(args),
    }),

    message: {
      success: false,
      message: "Too many requests. Please try again later.",
    },

    handler: (req, res) => {
      const retryAfter = req.rateLimit?.resetTime
        ? Math.ceil((req.rateLimit.resetTime.getTime() - Date.now()) / 1000)
        : undefined;

      res.status(429).json({
        success: false,
        message: "Too many requests. Please try again later.",
        retryAfter,
      });
    },
  });
}
