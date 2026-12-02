import { NextFunction, Request, Response } from "express";
import AppError from "../../application/AppError.js";
import logger from "../../infrastructure/logger.js";

const ErrorHandlerMiddleware = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const message = statusCode !== 500 ? err.message : "Internal Server Error";

  logger.error(err);

  res.status(statusCode).json({
    success: false,
    message,
  });
};
export default ErrorHandlerMiddleware;
