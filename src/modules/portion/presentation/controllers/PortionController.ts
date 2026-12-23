import { Request, Response } from "express";
import AppError from "../../../../shared/application/AppError.js";
import {
  extractAttachmentFiles,
  parseJsonField,
  parseValidUUID,
} from "../../../../shared/presentation/utils/requestParsers.js";
import CreatePortion from "../../application/use-cases/CreatePortion.js";
import EditPortion from "../../application/use-cases/EditPortion.js";
import GetPortionById from "../../application/use-cases/GetPortionById.js";
import GetPortions from "../../application/use-cases/GetPortions.js";
import {
  createPortionSchema,
  editPortionSchema,
  getPortionsQuerySchema,
} from "../validators/portionSchema.js";

export default class PortionController {
  constructor(
    private readonly createPortionUseCase: CreatePortion,
    private readonly editPortionUseCase: EditPortion,
    private readonly getPortionsUseCase: GetPortions,
    private readonly getPortionByIdUseCase: GetPortionById,
  ) {}

  getPortions = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const query = getPortionsQuerySchema.parse(req.query);

    const result = await this.getPortionsUseCase.execute(query, {
      userId: req.user.id,
      role: req.user.role,
      schoolId: req.user.schoolId,
    });

    res.status(200).json({ success: true, data: result });
  };

  getPortionById = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const portionId = parseValidUUID(
      req.params.id,
      "Portion ID is required",
      "Invalid portion ID",
    );

    const result = await this.getPortionByIdUseCase.execute(portionId, {
      userId: req.user.id,
      role: req.user.role,
      schoolId: req.user.schoolId,
    });

    res.status(200).json({ success: true, data: result });
  };

  createPortion = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const attachments = extractAttachmentFiles(req);
    const data = createPortionSchema.parse({
      ...req.body,
      attachments,
    });

    const result = await this.createPortionUseCase.execute({
      teacherId: req.user.id,
      schoolId: req.user.schoolId,
      teachingAssignmentId: data.teachingAssignmentId,
      timetableEntryId: data.timetableEntryId,
      date: data.date ?? undefined,
      title: data.title,
      description: data.description,
      attachments: data.attachments,
    });

    res.status(201).json({ success: true, data: result });
  };

  editPortion = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const portionId = parseValidUUID(
      req.params.id,
      "Portion ID is required",
      "Invalid portion ID",
    );

    const attachments = extractAttachmentFiles(req);
    const data = editPortionSchema.parse({
      ...req.body,
      attachmentsToRemove: parseJsonField(
        req.body?.attachmentsToRemove,
        "Invalid attachmentsToRemove JSON payload",
      ),
      attachments,
    });

    const result = await this.editPortionUseCase.execute(
      portionId,
      data,
      req.user.id,
    );

    res.status(200).json({ success: true, data: result });
  };
}
