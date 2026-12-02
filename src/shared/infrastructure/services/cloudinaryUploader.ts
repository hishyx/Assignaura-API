import { UploadApiResponse } from "cloudinary";
import IImageUploadService from "../../application/interfaces/IImageUploadService.js";
import cloudinary from "../storage/cloudinaryConfig.js";
import { Readable } from "stream";

export default class ImageUploadService implements IImageUploadService {
  constructor() {}

  async uploadImage(
    buffer: Buffer,
    folder: string,
  ): Promise<UploadApiResponse> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: "image",
        },
        (error, result) => {
          if (error) {
            return reject(error);
          }

          if (!result) {
            return reject(new Error("Cloudinary upload failed"));
          }

          resolve(result);
        },
      );

      Readable.from([buffer]).pipe(uploadStream);
    });
  }
}
