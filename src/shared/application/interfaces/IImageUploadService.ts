import { UploadApiResponse } from "cloudinary";

export default interface IImageUploadService {
  uploadImage(buffer: Buffer, folder: string): Promise<UploadApiResponse>;
}
