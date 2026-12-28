import { Writable } from "node:stream";
import pino from "pino";
import { LogEntryDTO, LogLevel } from "../application/dtos/logDto.js";
import env from "./envConfig.js";
import { logBuffer } from "./logBuffer.js";

const isDevelopment = env.NODE_ENV !== "production";
const logLevel = isDevelopment ? "debug" : "info";

const LEVEL_NAMES: Record<number, LogLevel> = {
  10: "trace",
  20: "debug",
  30: "info",
  40: "warn",
  50: "error",
  60: "fatal",
};

const REDACT_PATHS = [
  "password",
  "*.password",
  "passwordHash",
  "*.passwordHash",
  "token",
  "*.token",
  "accessToken",
  "*.accessToken",
  "refreshToken",
  "*.refreshToken",
  "cookie",
  "*.cookie",
  "headers.cookie",
  "req.headers.cookie",
  "authorization",
  "*.authorization",
  "headers.authorization",
  "req.headers.authorization",
];

const bufferStream = new Writable({
  write(chunk, _encoding, callback) {
    try {
      const raw = JSON.parse(chunk.toString()) as Record<string, unknown>;
      const { level, time, msg, pid: _pid, hostname: _hostname, ...data } = raw;

      const entry: LogEntryDTO = {
        level: LEVEL_NAMES[typeof level === "number" ? level : 30] ?? "info",
        time:
          typeof time === "number"
            ? new Date(time).toISOString()
            : new Date().toISOString(),
        message: typeof msg === "string" ? msg : "",
        data,
      };

      logBuffer.push(entry);
    } catch {
      // Ignore malformed log chunks
    }

    callback();
  },
});

const consoleStream = isDevelopment
  ? pino.transport({
      target: "pino-pretty",
      options: {
        colorize: true,
        translateTime: "SYS:standard",
        ignore: "pid,hostname",
        errorLikeObjectKeys: ["err", "error"],
      },
    })
  : process.stdout;

const logger = pino(
  {
    level: logLevel,
    redact: {
      paths: REDACT_PATHS,
      censor: "[REDACTED]",
    },
    serializers: {
      err: pino.stdSerializers.err,
    },
  },
  pino.multistream([
    { level: logLevel, stream: consoleStream },
    { level: logLevel, stream: bufferStream },
  ]),
);

export default logger;
