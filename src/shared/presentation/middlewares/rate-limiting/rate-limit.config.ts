import { Request } from "express";
import { ipKeyGenerator } from "express-rate-limit";
import { createRateLimiter } from "./rate-limit.factory.js";
import AppError from "../../../application/AppError.js";
import UserRoles from "../../../domain/enums/UserRoles.js";

const normalizeString = (value: unknown): string | undefined => {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim().toLowerCase();
  return trimmed.length > 0 ? trimmed : undefined;
};

export const createAuthenticatedUserLimiter = () =>
  createRateLimiter({
    windowMs: 60 * 1000,
    limit: 100,
    prefix: "authenticated-user",

    keyGenerator: (req: Request) => {
      if (!req.user) {
        throw new AppError("authenticatedUserLimiter requires req.user", 401);
      }

      return req.user.id;
    },
  });

export const createSchoolRequestLimiter = () =>
  createRateLimiter({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    prefix: "school-request",

    keyGenerator: (req: Request) => {
      const email = normalizeString(req.body?.email);

      if (email) {
        return `email:${email}`;
      }

      return `ip:${ipKeyGenerator(req.ip ?? "unknown")}`;
    },
  });

export const createLoginRequestLimiter = () =>
  createRateLimiter({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    prefix: "login-request",

    keyGenerator: (req: Request) => {
      const ip = ipKeyGenerator(req.ip ?? "unknown");
      const email = normalizeString(req.body?.email);
      const schoolCode = normalizeString(req.body?.schoolCode);
      const admissionNumber = normalizeString(req.body?.admissionNumber);
      const isStudentFlow =
        req.body?.role === UserRoles.STUDENT ||
        (!req.body?.role && Boolean(admissionNumber));

      if (isStudentFlow && schoolCode && admissionNumber) {
        return `ip:${ip}:student:${schoolCode}:${admissionNumber}`;
      }

      if (email) {
        return `ip:${ip}:email:${email}`;
      }

      return `ip:${ip}`;
    },
  });
