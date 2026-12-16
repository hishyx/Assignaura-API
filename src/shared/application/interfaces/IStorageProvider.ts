export interface UploadFile {
  buffer: Buffer;
  fileName: string;
  mimeType: string;
  folder?: string;
}

export interface StoredFile {
  key: string;
  url?: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
}

export interface IStorageProvider {
  upload(file: UploadFile): Promise<StoredFile>;
  delete(key: string): Promise<void>;
  getSignedUrl(key: string): Promise<string>;
}
