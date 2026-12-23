import AppError from "../../../../shared/application/AppError.js";
import IImageUploadService from "../../../../shared/application/interfaces/IImageUploadService.js";
import { IGalleryRepository } from "../interfaces/IGalleryRepository.js";

export default class DeleteGalleryImage {
  constructor(
    private readonly galleryRepo: Pick<
      IGalleryRepository,
      "getUploadByPublicKey" | "deleteUploadById"
    >,
    private readonly imageUploader: IImageUploadService,
  ) {}

  execute = async (publicKey: string, schoolId: string): Promise<void> => {
    const upload = await this.galleryRepo.getUploadByPublicKey(publicKey);

    if (!upload) {
      throw new AppError("Gallery image not found", 404);
    }

    if (upload.schoolId !== schoolId) {
      throw new AppError("Forbidden", 403);
    }

    await this.imageUploader.deleteImage?.(upload.imagePublicKey);
    await this.galleryRepo.deleteUploadById(upload.id);
  };
}
