import pino from "pino";
import env from "./envConfig.js";

const isDevelopment = env.NODE_ENV !== "production";

const logger = pino({
  level: isDevelopment ? "debug" : "info",

  transport: isDevelopment
    ? {
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "SYS:standard",
          ignore: "pid,hostname",
          errorLikeObjectKeys: ["err", "error"],
        },
      }
    : undefined,

  serializers: {
    err: pino.stdSerializers.err,
  },
});

export default logger;
