import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl as createPresignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";
import path from "path";
import AppError from "../../application/AppError.js";
import {
  IStorageProvider,
  StoredFile,
  UploadFile,
} from "../../application/interfaces/IStorageProvider.js";
import logger from "../logger.js";
import { filebase, FILEBASE_BUCKET_NAME } from "../storage/fileBaseConfig.js";

const SIGNED_URL_EXPIRY_SECONDS = 300;

const sanitizeFileName = (rawName: string): string => {
  const baseName = path.basename(rawName).trim();
  const cleaned = baseName.replace(/[^a-zA-Z0-9._-]/g, "_");
  return cleaned || "file";
};

const sanitizeFolder = (folder?: string): string | null => {
  if (!folder) return null;
  const segments = folder
    .split("/")
    .map((segment) => segment.trim().replace(/[^a-zA-Z0-9._-]/g, "_"))
    .filter((segment) => segment.length > 0 && segment !== "." && segment !== "..");

  return segments.length > 0 ? segments.join("/") : null;
};

export default class FilebaseStorageService implements IStorageProvider {
  async upload(file: UploadFile): Promise<StoredFile> {
    if (!file.buffer || file.buffer.byteLength === 0) {
      throw new AppError("File buffer is empty", 400);
    }

    const sanitizedName = sanitizeFileName(file.fileName);
    const safeFolder = sanitizeFolder(file.folder);
    const uniqueName = `${randomUUID()}-${sanitizedName}`;
    const key = safeFolder ? `${safeFolder}/${uniqueName}` : uniqueName;

    try {
      await filebase.send(
        new PutObjectCommand({
          Bucket: FILEBASE_BUCKET_NAME,
          Key: key,
          Body: file.buffer,
          ContentType: file.mimeType,
          ContentLength: file.buffer.byteLength,
        }),
      );

      return {
        key,
        fileName: sanitizedName,
        mimeType: file.mimeType,
        fileSize: file.buffer.byteLength,
      };
    } catch (error) {
      logger.error(
        {
          key,
          mimeType: file.mimeType,
          errorName: error instanceof Error ? error.name : "UnknownError",
        },
        "Filebase upload failed",
      );
      throw new AppError("Failed to upload file to storage", 502);
    }
  }

  async delete(key: string): Promise<void> {
    if (!key?.trim()) {
      throw new AppError("Storage key is required", 400);
    }
    // Demo seed attachments may point at public, externally hosted sample files.
    if (/^https:\/\//i.test(key)) return;

    try {
      await filebase.send(
        new DeleteObjectCommand({
          Bucket: FILEBASE_BUCKET_NAME,
          Key: key,
        }),
      );
    } catch (error) {
      logger.error(
        {
          key,
          errorName: error instanceof Error ? error.name : "UnknownError",
        },
        "Filebase delete failed",
      );
      throw new AppError("Failed to delete file from storage", 502);
    }
  }

  async getSignedUrl(key: string): Promise<string> {
    if (!key?.trim()) {
      throw new AppError("Storage key is required", 400);
    }
    // Public demo attachments are already usable URLs and cannot be signed by Filebase.
    if (/^https:\/\//i.test(key)) return key;

    try {
      const command = new GetObjectCommand({
        Bucket: FILEBASE_BUCKET_NAME,
        Key: key,
      });

      return await createPresignedUrl(filebase, command, {
        expiresIn: SIGNED_URL_EXPIRY_SECONDS,
      });
    } catch (error) {
      logger.error(
        {
          key,
          errorName: error instanceof Error ? error.name : "UnknownError",
        },
        "Filebase signed URL generation failed",
      );
      throw new AppError("Failed to generate file download URL", 502);
    }
  }
}
