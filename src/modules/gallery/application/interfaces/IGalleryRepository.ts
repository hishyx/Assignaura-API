import {
  CreateGalleryUploadRepoDTO,
  GalleryUploadDetailDTO,
  GalleryUploadListItemDTO,
  GalleryUploadScopeDTO,
} from "../dtos/galleryDto.js";

export interface IGalleryRepository {
  createUpload(
    data: CreateGalleryUploadRepoDTO,
  ): Promise<GalleryUploadDetailDTO>;
  getUploadsBySchoolId(schoolId: string): Promise<GalleryUploadListItemDTO[]>;
  getUploadById(id: string): Promise<GalleryUploadScopeDTO | null>;
  getUploadByPublicKey(
    publicKey: string,
  ): Promise<GalleryUploadScopeDTO | null>;
  deleteUploadById(id: string): Promise<void>;
}
