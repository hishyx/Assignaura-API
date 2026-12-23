import { Request, Response } from "express";
import AppError from "../../../../shared/application/AppError.js";
import { parseValidUUID } from "../../../../shared/presentation/utils/requestParsers.js";
import DeleteGalleryImage from "../../application/use-cases/DeleteGalleryImage.js";
import GetGalleryUploadById from "../../application/use-cases/GetGalleryUploadById.js";
import GetGalleryUploads from "../../application/use-cases/GetGalleryUploads.js";
import UploadGalleryImage from "../../application/use-cases/UploadGalleryImage.js";
import { uploadGalleryImageSchema } from "../validators/gallerySchema.js";

export default class GalleryController {
  constructor(
    private readonly uploadGalleryImageUseCase: UploadGalleryImage,
    private readonly getGalleryUploadsUseCase: GetGalleryUploads,
    private readonly getGalleryUploadByIdUseCase: GetGalleryUploadById,
    private readonly deleteGalleryImageUseCase: DeleteGalleryImage,
  ) {}

  uploadImage = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    if (!req.file?.buffer) {
      throw new AppError("Image file is required", 400);
    }

    const { title, description } = uploadGalleryImageSchema.parse(req.body);

    const result = await this.uploadGalleryImageUseCase.execute({
      schoolId: req.user.schoolId,
      image: req.file.buffer,
      title,
      description,
    });

    res.status(201).json({ success: true, data: result });
  };

  getUploads = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const result = await this.getGalleryUploadsUseCase.execute(
      req.user.schoolId,
    );

    res.status(200).json({ success: true, data: result });
  };

  getUploadById = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const uploadId = parseValidUUID(
      req.params.id,
      "Gallery upload ID is required",
      "Invalid gallery upload ID",
    );

    const result = await this.getGalleryUploadByIdUseCase.execute(
      uploadId,
      req.user.schoolId,
    );

    res.status(200).json({ success: true, data: result });
  };

  deleteImage = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const rawParam = req.params.publicKey;
    const publicKey =
      typeof rawParam === "string" ? decodeURIComponent(rawParam).trim() : "";

    if (!publicKey) {
      throw new AppError("Image public ID is required", 400);
    }

    await this.deleteGalleryImageUseCase.execute(publicKey, req.user.schoolId);

    res.status(200).json({
      success: true,
      message: "Gallery image deleted",
    });
  };
}
