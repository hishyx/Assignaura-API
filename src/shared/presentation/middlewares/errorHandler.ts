import { NextFunction, Request, Response } from "express";
import { MulterError } from "multer";
import { ZodError } from "zod";
import { Prisma } from "../../../../generated/prisma/client.js";
import AppError from "../../application/AppError.js";
import logger from "../../infrastructure/logger.js";

const ErrorHandlerMiddleware = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (err instanceof AppError) {
    logger.warn({ err, statusCode: err.statusCode }, err.message);
    res.status(err.statusCode).json({ success: false, message: err.message });
    return;
  }

  if (err instanceof ZodError) {
    const errors = err.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
    logger.warn({ errors }, "Validation error");
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
    });
    return;
  }

  if (err instanceof MulterError) {
    const statusCode = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    logger.warn({ err, statusCode }, err.message);
    res.status(statusCode).json({ success: false, message: err.message });
    return;
  }

  if (err instanceof SyntaxError && "body" in err) {
    logger.warn({ err }, "Invalid JSON payload");
    res.status(400).json({ success: false, message: "Invalid JSON payload" });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      res.status(409).json({ success: false, message: "Resource already exists" });
      return;
    }
    if (err.code === "P2025") {
      res.status(404).json({ success: false, message: "Resource not found" });
      return;
    }
  }

  logger.error(err);

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
};

export default ErrorHandlerMiddleware;
