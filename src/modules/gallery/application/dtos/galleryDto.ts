export interface GalleryUploadListItemDTO {
  id: string;
  galleryId: string;
  imageUrl: string;
  imagePublicKey: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface GalleryUploadDetailDTO extends GalleryUploadListItemDTO {
  title: string | null;
  description: string | null;
}

export interface CreateGalleryUploadInputDTO {
  schoolId: string;
  image: Buffer;
  title?: string | null;
  description?: string | null;
}

export interface CreateGalleryUploadRepoDTO {
  schoolId: string;
  imageUrl: string;
  imagePublicKey: string;
  title?: string | null;
  description?: string | null;
}

export interface GalleryUploadScopeDTO extends GalleryUploadDetailDTO {
  schoolId: string;
}
