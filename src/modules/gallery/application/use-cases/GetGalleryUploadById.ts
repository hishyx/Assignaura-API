import AppError from "../../../../shared/application/AppError.js";
import { GalleryUploadDetailDTO } from "../dtos/galleryDto.js";
import { IGalleryRepository } from "../interfaces/IGalleryRepository.js";

export default class GetGalleryUploadById {
  constructor(
    private readonly galleryRepo: Pick<IGalleryRepository, "getUploadById">,
  ) {}

  execute = async (
    id: string,
    requesterSchoolId: string,
  ): Promise<GalleryUploadDetailDTO> => {
    const upload = await this.galleryRepo.getUploadById(id);

    if (!upload) {
      throw new AppError("Gallery upload not found", 404);
    }

    if (upload.schoolId !== requesterSchoolId) {
      throw new AppError("Forbidden", 403);
    }

    const { schoolId: _schoolId, ...detail } = upload;
    return detail;
  };
}
