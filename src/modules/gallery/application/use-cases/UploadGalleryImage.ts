import IImageUploadService from "../../../../shared/application/interfaces/IImageUploadService.js";
import {
  CreateGalleryUploadInputDTO,
  GalleryUploadDetailDTO,
} from "../dtos/galleryDto.js";
import { IGalleryRepository } from "../interfaces/IGalleryRepository.js";

export default class UploadGalleryImage {
  constructor(
    private readonly galleryRepo: Pick<IGalleryRepository, "createUpload">,
    private readonly imageUploader: IImageUploadService,
  ) {}

  execute = async (
    data: CreateGalleryUploadInputDTO,
  ): Promise<GalleryUploadDetailDTO> => {
    const uploaded = await this.imageUploader.uploadImage(
      data.image,
      `assignaura/schools/${data.schoolId}/gallery`,
    );

    try {
      return await this.galleryRepo.createUpload({
        schoolId: data.schoolId,
        imageUrl: uploaded.url,
        imagePublicKey: uploaded.publicId,
        title: data.title ?? null,
        description: data.description ?? null,
      });
    } catch (error) {
      await this.imageUploader.deleteImage?.(uploaded.publicId)?.catch(() => {});
      throw error;
    }
  };
}
