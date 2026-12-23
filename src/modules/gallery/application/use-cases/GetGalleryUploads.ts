import { GalleryUploadListItemDTO } from "../dtos/galleryDto.js";
import { IGalleryRepository } from "../interfaces/IGalleryRepository.js";

export default class GetGalleryUploads {
  constructor(
    private readonly galleryRepo: Pick<
      IGalleryRepository,
      "getUploadsBySchoolId"
    >,
  ) {}

  execute = async (schoolId: string): Promise<GalleryUploadListItemDTO[]> => {
    return this.galleryRepo.getUploadsBySchoolId(schoolId);
  };
}
