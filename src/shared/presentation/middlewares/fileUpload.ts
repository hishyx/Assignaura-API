import multer from "multer";
import AppError from "../../application/AppError.js";

const JPEG_MAGIC = [0xff, 0xd8, 0xff];
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const hasPrefix = (buffer: Buffer, bytes: number[]): boolean =>
  buffer.length >= bytes.length && bytes.every((b, i) => buffer[i] === b);

export const isValidImageBuffer = (buffer: Buffer): boolean => {
  const isWebp =
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP";

  return (
    hasPrefix(buffer, JPEG_MAGIC) || hasPrefix(buffer, PNG_MAGIC) || isWebp
  );
};

export const fileUploadFactory = (
  allowedTypes: string[],
  errMessage: string,
  maxFiles: number = 1,
  maxFileSize: number = 5 * 1024 * 1024,
) => {
  return multer({
    storage: multer.memoryStorage(),

    fileFilter: (req, file, cb) => {
      if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new AppError(errMessage, 400));
      }
    },

    limits: {
      fileSize: maxFileSize,
      files: maxFiles,
    },
  });
};
