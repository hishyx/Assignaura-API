import { Readable } from "stream";
import IImageUploadService, {
  UploadedImage,
} from "../../application/interfaces/IImageUploadService.js";
import cloudinary from "../storage/cloudinaryConfig.js";

export default class ImageUploadService implements IImageUploadService {
  async uploadImage(buffer: Buffer, folder: string): Promise<UploadedImage> {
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

          if (!result?.secure_url || !result.public_id) {
            return reject(new Error("Cloudinary upload failed"));
          }

          resolve({
            url: result.secure_url,
            publicId: result.public_id,
          });
        },
      );

      Readable.from([buffer]).pipe(uploadStream);
    });
  }

  async deleteImage(publicId: string): Promise<void> {
    await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
  }
}
