export interface UploadedImage {
  url: string;
  publicId: string;
}

export default interface IImageUploadService {
  uploadImage(buffer: Buffer, folder: string): Promise<UploadedImage>;
  deleteImage?(publicId: string): Promise<void>;
}
