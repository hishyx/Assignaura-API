import prisma from "../../../../shared/infrastructure/database/postgresConfig.js";
import {
  CreateGalleryUploadRepoDTO,
  GalleryUploadDetailDTO,
  GalleryUploadListItemDTO,
  GalleryUploadScopeDTO,
} from "../../application/dtos/galleryDto.js";
import { IGalleryRepository } from "../../application/interfaces/IGalleryRepository.js";

const GALLERY_UPLOAD_LIST_SELECT = {
  id: true,
  galleryId: true,
  imageUrl: true,
  imagePublicKey: true,
  createdAt: true,
  updatedAt: true,
} as const;

const GALLERY_UPLOAD_DETAIL_SELECT = {
  ...GALLERY_UPLOAD_LIST_SELECT,
  title: true,
  description: true,
} as const;

const GALLERY_UPLOAD_SCOPE_SELECT = {
  ...GALLERY_UPLOAD_DETAIL_SELECT,
  gallery: {
    select: {
      schoolId: true,
    },
  },
} as const;

export default class GalleryRepository implements IGalleryRepository {
  createUpload = async (
    data: CreateGalleryUploadRepoDTO,
  ): Promise<GalleryUploadDetailDTO> => {
    return prisma.$transaction(async (tx) => {
      const gallery = await tx.gallery.upsert({
        where: { schoolId: data.schoolId },
        update: {},
        create: { schoolId: data.schoolId },
        select: { id: true },
      });

      return tx.galleryUpload.create({
        data: {
          galleryId: gallery.id,
          imageUrl: data.imageUrl,
          imagePublicKey: data.imagePublicKey,
          title: data.title ?? null,
          description: data.description ?? null,
        },
        select: GALLERY_UPLOAD_DETAIL_SELECT,
      });
    });
  };

  getUploadsBySchoolId = async (
    schoolId: string,
  ): Promise<GalleryUploadListItemDTO[]> => {
    return prisma.galleryUpload.findMany({
      where: {
        gallery: { schoolId },
      },
      select: GALLERY_UPLOAD_LIST_SELECT,
      orderBy: [{ createdAt: "desc" }],
    });
  };

  getUploadById = async (
    id: string,
  ): Promise<GalleryUploadScopeDTO | null> => {
    const upload = await prisma.galleryUpload.findUnique({
      where: { id },
      select: GALLERY_UPLOAD_SCOPE_SELECT,
    });

    if (!upload) return null;

    const { gallery, ...detail } = upload;
    return {
      ...detail,
      schoolId: gallery.schoolId,
    };
  };

  getUploadByPublicKey = async (
    publicKey: string,
  ): Promise<GalleryUploadScopeDTO | null> => {
    const upload = await prisma.galleryUpload.findFirst({
      where: { imagePublicKey: publicKey },
      select: GALLERY_UPLOAD_SCOPE_SELECT,
    });

    if (!upload) return null;

    const { gallery, ...detail } = upload;
    return {
      ...detail,
      schoolId: gallery.schoolId,
    };
  };

  deleteUploadById = async (id: string): Promise<void> => {
    await prisma.galleryUpload.delete({
      where: { id },
    });
  };
}
