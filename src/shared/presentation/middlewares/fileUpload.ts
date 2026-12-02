import multer from "multer";
import AppError from "../../application/AppError.js";

export const fileUploadFactory = (
  allowedTypes: string[],
  errMessage: string,
  maxFiles: number = 1,
  maxFileSize: number = 5 * 1024 * 1024,
) => {
  return multer({
    storage: multer.memoryStorage(),

    fileFilter: (req, file, cb) => {
      console.log({
        originalname: file.originalname,
        mimetype: file.mimetype,
      });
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
