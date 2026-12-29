import { HeadBucketCommand } from "@aws-sdk/client-s3";
import { statfs } from "node:fs/promises";
import os from "node:os";
import prisma from "../../../../shared/infrastructure/database/postgresConfig.js";
import redisClient from "../../../../shared/infrastructure/database/redisConfig.js";
import logger from "../../../../shared/infrastructure/logger.js";
import cloudinary from "../../../../shared/infrastructure/storage/cloudinaryConfig.js";
import {
  filebase,
  FILEBASE_BUCKET_NAME,
} from "../../../../shared/infrastructure/storage/fileBaseConfig.js";
import { getSocketHealth } from "../../../../shared/infrastructure/websocket/socket.server.js";
import {
  InfrastructureHealthResultDTO,
  ServiceHealthDTO,
  StorageUsageDTO,
  SystemMemoryDTO,
} from "../dtos/analyticsDto.js";

const CHECK_TIMEOUT_MS = 3_000;

const toMB = (bytes: number): number => Math.round(bytes / 1024 / 1024);
const toGB = (bytes: number): number =>
  Math.round((bytes / 1024 ** 3) * 100) / 100;
const toPercent = (used: number, total: number): number =>
  total > 0 ? Math.round((used / total) * 10000) / 100 : 0;

const getSystemMemory = (): SystemMemoryDTO => {
  const totalBytes = os.totalmem();
  const freeBytes = os.freemem();
  const usedBytes = totalBytes - freeBytes;

  return {
    totalMB: toMB(totalBytes),
    usedMB: toMB(usedBytes),
    freeMB: toMB(freeBytes),
    usagePercent: toPercent(usedBytes, totalBytes),
  };
};

const getStorageUsage = async (): Promise<StorageUsageDTO | null> => {
  try {
    const stat = await statfs("/");
    const totalBytes = stat.blocks * stat.bsize;
    const freeBytes = stat.bavail * stat.bsize;
    const usedBytes = totalBytes - freeBytes;

    return {
      totalGB: toGB(totalBytes),
      usedGB: toGB(usedBytes),
      freeGB: toGB(freeBytes),
      usagePercent: toPercent(usedBytes, totalBytes),
    };
  } catch (error) {
    logger.warn({ err: error }, "Failed to read storage usage");
    return null;
  }
};

const runHealthCheck = async (
  service: string,
  check: () => Promise<void>,
): Promise<ServiceHealthDTO> => {
  const startedAt = Date.now();
  let timer: NodeJS.Timeout | undefined;

  try {
    await Promise.race([
      check(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          const timeoutError = new Error(`${service} health check timed out`);
          timeoutError.name = "TimeoutError";
          reject(timeoutError);
        }, CHECK_TIMEOUT_MS);
      }),
    ]);

    return {
      status: "up",
      latencyMs: Date.now() - startedAt,
    };
  } catch (error) {
    logger.warn({ service, err: error }, "Infrastructure health check failed");

    return {
      status: "down",
      latencyMs: Date.now() - startedAt,
      error: error instanceof Error ? error.name : "UnknownError",
    };
  } finally {
    clearTimeout(timer);
  }
};

export class GetInfrastructureHealth {
  execute = async (): Promise<InfrastructureHealthResultDTO> => {
    const [database, redis, filebaseHealth, cloudinaryHealth, storage] =
      await Promise.all([
        runHealthCheck("database", async () => {
          await prisma.$queryRaw`SELECT 1`;
        }),
        runHealthCheck("redis", async () => {
          if (!redisClient.isOpen) {
            throw new Error("Redis client is not connected");
          }
          await redisClient.ping();
        }),
        runHealthCheck("filebase", async () => {
          await filebase.send(
            new HeadBucketCommand({ Bucket: FILEBASE_BUCKET_NAME }),
          );
        }),
        runHealthCheck("cloudinary", async () => {
          await cloudinary.api.ping();
        }),
        getStorageUsage(),
      ]);

    const services = {
      database,
      redis,
      filebase: filebaseHealth,
      cloudinary: cloudinaryHealth,
      socket: getSocketHealth(),
    };

    const allHealthy = Object.values(services).every(
      (service) => service.status === "up",
    );
    const mem = process.memoryUsage();

    return {
      status: allHealthy ? "healthy" : "degraded",
      services,
      server: {
        uptimeSeconds: Math.floor(process.uptime()),
        memoryMB: {
          rss: toMB(mem.rss),
          heapUsed: toMB(mem.heapUsed),
          heapTotal: toMB(mem.heapTotal),
        },
        systemMemory: getSystemMemory(),
        storage,
        nodeVersion: process.version,
        timestamp: new Date().toISOString(),
      },
    };
  };
}
