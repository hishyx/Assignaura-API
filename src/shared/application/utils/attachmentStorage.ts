import {
  IStorageProvider,
  StoredFile,
  UploadFile,
} from "../interfaces/IStorageProvider.js";

export interface AttachmentInputDTO {
  fileName: string;
  fileKey: string;
  mimeType: string;
  fileSize: number;
  sequence: number;
}

export const cleanupAttachmentKeys = async (
  storageProvider: IStorageProvider,
  keys: string[],
): Promise<void> => {
  if (keys.length === 0) return;
  await Promise.allSettled(keys.map((key) => storageProvider.delete(key)));
};

export const uploadAttachmentBatch = async (
  storageProvider: IStorageProvider,
  files: UploadFile[],
  folder: string,
  startSequence: number = 0,
): Promise<AttachmentInputDTO[]> => {
  if (files.length === 0) return [];

  const uploadResults = await Promise.allSettled(
    files.map((file) => storageProvider.upload({ ...file, folder })),
  );

  const uploadedFiles: StoredFile[] = [];
  for (const result of uploadResults) {
    if (result.status === "fulfilled") {
      uploadedFiles.push(result.value);
    }
  }

  const failedUpload = uploadResults.find(
    (result): result is PromiseRejectedResult => result.status === "rejected",
  );

  if (failedUpload) {
    await cleanupAttachmentKeys(
      storageProvider,
      uploadedFiles.map((file) => file.key),
    );
    throw failedUpload.reason;
  }

  return uploadedFiles.map((file, index) => ({
    fileName: file.fileName,
    fileKey: file.key,
    mimeType: file.mimeType,
    fileSize: file.fileSize,
    sequence: startSequence + index,
  }));
};
