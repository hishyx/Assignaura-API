import { Request } from "express";
import AppError from "../../application/AppError.js";
import { isValidImageBuffer } from "../middlewares/fileUpload.js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const parseValidUUID = (
  value: unknown,
  missingMessage: string,
  invalidMessage: string,
  statusCode: number = 400,
): string => {
  if (typeof value !== "string" || !value.trim()) {
    throw new AppError(missingMessage, statusCode);
  }

  const trimmed = value.trim();
  if (!UUID_REGEX.test(trimmed)) {
    throw new AppError(invalidMessage, statusCode);
  }

  return trimmed;
};

export const parseJsonField = (
  value: unknown,
  invalidMessage: string,
): unknown => {
  if (typeof value !== "string") return value;

  try {
    return JSON.parse(value);
  } catch {
    throw new AppError(invalidMessage, 400);
  }
};

export const parseOptionalBoolean = (
  value: unknown,
  fieldName: string,
): boolean | undefined => {
  if (value === undefined) return undefined;
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  throw new AppError(`Invalid boolean value for ${fieldName}`, 400);
};

export const extractImageBuffers = (
  req: Request,
): { logo?: Buffer; banner?: Buffer } => {
  const files = req.files as
    | { [fieldname: string]: Express.Multer.File[] }
    | undefined;

  const logo = files?.logo?.[0]?.buffer;
  const banner = files?.banner?.[0]?.buffer;

  if (logo && !isValidImageBuffer(logo)) {
    throw new AppError("Invalid logo image file", 400);
  }

  if (banner && !isValidImageBuffer(banner)) {
    throw new AppError("Invalid banner image file", 400);
  }

  return { logo, banner };
};

export const extractProfilePicBuffer = (req: Request): Buffer | undefined => {
  const profilePic = req.file?.buffer;

  if (profilePic && !isValidImageBuffer(profilePic)) {
    throw new AppError("Invalid profilePic image file", 400);
  }

  return profilePic;
};
