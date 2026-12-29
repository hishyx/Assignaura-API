import type { Server as HttpServer } from "node:http";
import { Server, type ExtendedError, type Socket } from "socket.io";
import UserRoles from "../../domain/enums/UserRoles.js";
import env from "../envConfig.js";
import { logBuffer } from "../logBuffer.js";
import logger from "../logger.js";

type SocketAuthMiddleware = (
  socket: Socket,
  next: (err?: ExtendedError) => void,
) => void;

const HEALTH_ROOM = "platform:health";
const LOGS_ROOM = "platform:logs";
const HEALTH_POLL_INTERVAL_MS = 30_000;

let io: Server | undefined;
let healthTimer: NodeJS.Timeout | undefined;
let unsubscribeLogs: (() => void) | undefined;

const stopHealthUpdates = (): void => {
  if (!healthTimer) return;
  clearInterval(healthTimer);
  healthTimer = undefined;
};

const stopLogStream = (): void => {
  if (!unsubscribeLogs) return;
  unsubscribeLogs();
  unsubscribeLogs = undefined;
};

const emitHealth = async (getHealth: () => Promise<unknown>): Promise<void> => {
  if (!io) return;

  try {
    const health = await getHealth();
    io.to(HEALTH_ROOM).emit("health:update", health);
  } catch (error) {
    logger.warn({ err: error }, "Failed to broadcast infrastructure health");
  }
};

export const initializeSocket = (
  httpServer: HttpServer,
  socketAuth: SocketAuthMiddleware,
  getHealth: () => Promise<unknown>,
) => {
  io = new Server(httpServer, {
    cors: {
      origin: env.CLIENT_URLS,
      credentials: true,
    },
  });

  io.use(socketAuth);

  io.on("connection", (socket) => {
    if (socket.data.user?.role !== UserRoles.PLATFORM_ADMIN) return;

    void socket.join([HEALTH_ROOM, LOGS_ROOM]);
    socket.emit("logs:history", logBuffer.getRecent());

    void getHealth()
      .then((health) => socket.emit("health:update", health))
      .catch((error) =>
        logger.warn({ err: error }, "Failed to send initial health snapshot"),
      );

    if (!healthTimer) {
      healthTimer = setInterval(() => {
        void emitHealth(getHealth);
      }, HEALTH_POLL_INTERVAL_MS);
    }

    if (!unsubscribeLogs) {
      unsubscribeLogs = logBuffer.subscribe((entry) => {
        io?.to(LOGS_ROOM).emit("logs:new", entry);
      });
    }

    socket.on("disconnect", () => {
      const remainingHealth =
        io?.sockets.adapter.rooms.get(HEALTH_ROOM)?.size ?? 0;
      if (remainingHealth === 0) {
        stopHealthUpdates();
      }

      const remainingLogs = io?.sockets.adapter.rooms.get(LOGS_ROOM)?.size ?? 0;
      if (remainingLogs === 0) {
        stopLogStream();
      }
    });
  });

  return io;
};

export const getSocketHealth = () => ({
  status: io ? ("up" as const) : ("down" as const),
  connectedClients: io?.engine.clientsCount ?? 0,
});

export const getIO = (): Server => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized");
  }

  return io;
};

export const closeSocket = (): Promise<void> => {
  stopHealthUpdates();
  stopLogStream();

  return new Promise((resolve, reject) => {
    if (!io) {
      return resolve();
    }

    io.close((error) => {
      if (error) return reject(error);

      io = undefined;
      resolve();
    });
  });
};
