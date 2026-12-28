import { createServer, type Server } from "node:http";

import { createApp } from "./app.js";
import {
  authMiddleware,
  getInfrastructureHealth,
} from "./bootstrap/container.js";
import prisma, {
  connectDB,
} from "./shared/infrastructure/database/postgresConfig.js";
import redisClient from "./shared/infrastructure/database/redisConfig.js";
import env from "./shared/infrastructure/envConfig.js";
import logger from "./shared/infrastructure/logger.js";
import {
  closeSocket,
  initializeSocket,
} from "./shared/infrastructure/websocket/socket.server.js";

const PORT = env.PORT;
const SHUTDOWN_TIMEOUT_MS = 10_000;

let server: Server | undefined;
let isShuttingDown = false;

const closeHttpServer = (httpServer: Server): Promise<void> =>
  new Promise((resolve, reject) => {
    httpServer.close((err) => {
      if (err) return reject(err);
      resolve();
    });

    httpServer.closeIdleConnections?.();
  });

const shutdown = async (signal: string, exitCode = 0): Promise<void> => {
  if (isShuttingDown) {
    logger.warn({ signal }, "Shutdown already in progress, ignoring signal");
    return;
  }

  isShuttingDown = true;
  logger.info({ signal }, "Shutting down gracefully...");

  const forceExitTimer = setTimeout(() => {
    logger.error("Graceful shutdown timed out, forcing exit");
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);

  forceExitTimer.unref();

  let finalExitCode = exitCode;

  try {
    // Stop idle keep-alive sockets so closing the server doesn't hang
    server?.closeIdleConnections?.();

    // Closes Socket.IO and, when attached, also calls server.close()
    await closeSocket();
    logger.info("Socket.IO connections closed");

    // Explicit HTTP close fallback if Socket.IO wasn't attached
    if (server?.listening) {
      await closeHttpServer(server);
      logger.info("HTTP server closed");
    }

    await prisma.$disconnect();
    logger.info("PostgreSQL disconnected");

    if (redisClient.isOpen) {
      await redisClient.quit();
      logger.info("Redis disconnected");
    }
  } catch (error) {
    logger.error({ err: error }, "Error during graceful shutdown");
    finalExitCode = 1;
  } finally {
    clearTimeout(forceExitTimer);
    process.exit(finalExitCode);
  }
};

process.on("SIGTERM", () => {
  void shutdown("SIGTERM", 0);
});

process.on("SIGINT", () => {
  void shutdown("SIGINT", 0);
});

process.on("unhandledRejection", (reason) => {
  logger.error({ err: reason }, "Unhandled promise rejection");
  void shutdown("unhandledRejection", 1);
});

process.on("uncaughtException", (error) => {
  logger.error({ err: error }, "Uncaught exception");
  void shutdown("uncaughtException", 1);
});

try {
  await connectDB();
  await redisClient.connect();

  const app = createApp();

  server = createServer(app);

  initializeSocket(
    server,
    authMiddleware.socketAuth,
    getInfrastructureHealth.execute,
  );

  server.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
  });
} catch (error) {
  logger.error({ err: error }, "Application startup failed");
  void shutdown("startupFailure", 1);
}

export default server;
