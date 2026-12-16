import multer from "multer";
import AppError from "../../application/AppError.js";

const JPEG_MAGIC = [0xff, 0xd8, 0xff];
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-
const ID3_MAGIC = [0x49, 0x44, 0x33]; // ID3 (MP3)
const OGG_MAGIC = [0x4f, 0x67, 0x67, 0x53]; // OggS
const WEBM_MAGIC = [0x1a, 0x45, 0xdf, 0xa3]; // EBML/WebM

export const ALLOWED_ATTACHMENT_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "audio/mpeg",
  "audio/wav",
  "audio/ogg",
  "audio/mp4",
  "audio/webm",
];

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

export const isValidAttachmentBuffer = (
  buffer: Buffer,
  mimeType: string,
): boolean => {
  switch (mimeType) {
    case "image/jpeg":
      return hasPrefix(buffer, JPEG_MAGIC);
    case "image/png":
      return hasPrefix(buffer, PNG_MAGIC);
    case "image/webp":
      return (
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
      );
    case "application/pdf":
      return hasPrefix(buffer, PDF_MAGIC);
    case "audio/mpeg":
      return (
        hasPrefix(buffer, ID3_MAGIC) ||
        (buffer.length >= 2 &&
          buffer[0] === 0xff &&
          (buffer[1] & 0xe0) === 0xe0)
      );
    case "audio/wav":
      return (
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WAVE"
      );
    case "audio/ogg":
      return hasPrefix(buffer, OGG_MAGIC);
    case "audio/mp4":
      return (
        buffer.length >= 8 &&
        buffer.subarray(4, 8).toString("ascii") === "ftyp"
      );
    case "audio/webm":
      return hasPrefix(buffer, WEBM_MAGIC);
    default:
      return false;
  }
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
