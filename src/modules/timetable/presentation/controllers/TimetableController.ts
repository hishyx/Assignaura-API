import { Request, Response } from "express";
import AppError from "../../../../shared/application/AppError.js";
import { parseValidUUID } from "../../../../shared/presentation/utils/requestParsers.js";
import CreateTimeTableEntry from "../../application/use-cases/CreateTimeTableEntry.js";
import CreateTimeTableTemplate from "../../application/use-cases/CreateTimeTableTemplate.js";
import DeleteTimeTableTemplate from "../../application/use-cases/DeleteTimeTableTemplate.js";
import EditTimeTableTemplate from "../../application/use-cases/EditTimeTableTemplate.js";
import GetClassroomTimeTableEntries from "../../application/use-cases/GetClassroomTimeTableEntries.js";
import GetMyTimeTable from "../../application/use-cases/GetMyTimeTable.js";
import GetSchoolOffDays from "../../application/use-cases/GetSchoolOffDays.js";
import GetTimeTableTemplateById from "../../application/use-cases/GetTimeTableTemplateById.js";
import GetTimeTableTemplates from "../../application/use-cases/GetTimeTableTemplates.js";
import {
  createTimeTableEntrySchema,
  createTimeTableTemplateSchema,
  editTimeTableTemplateSchema,
  getClassroomEntriesQuerySchema,
} from "../validators/timetableSchema.js";

export default class TimetableController {
  constructor(
    private readonly getTimeTableTemplatesUseCase: GetTimeTableTemplates,
    private readonly getTimeTableTemplateByIdUseCase: GetTimeTableTemplateById,
    private readonly createTimeTableTemplateUseCase: CreateTimeTableTemplate,
    private readonly editTimeTableTemplateUseCase: EditTimeTableTemplate,
    private readonly deleteTimeTableTemplateUseCase: DeleteTimeTableTemplate,
    private readonly getClassroomTimeTableEntriesUseCase: GetClassroomTimeTableEntries,
    private readonly getMyTimeTableUseCase: GetMyTimeTable,
    private readonly getSchoolOffDaysUseCase: GetSchoolOffDays,
    private readonly createTimeTableEntryUseCase: CreateTimeTableEntry,
  ) {}

  getTemplates = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const result = await this.getTimeTableTemplatesUseCase.execute(
      req.user.schoolId,
    );

    res.status(200).json({ success: true, data: result });
  };

  getTemplateById = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const templateId = parseValidUUID(
      req.params.id,
      "Template ID is required",
      "Invalid template ID",
    );

    const result = await this.getTimeTableTemplateByIdUseCase.execute(
      templateId,
      req.user.schoolId,
    );

    res.status(200).json({ success: true, data: result });
  };

  createTemplate = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const data = createTimeTableTemplateSchema.parse(req.body);

    const slots = data.slots.map((slot, index) => ({
      ...slot,
      sequence: slot.sequence ?? index + 1,
    }));

    const result = await this.createTimeTableTemplateUseCase.execute({
      schoolId: req.user.schoolId,
      name: data.name,
      offDays: data.offDays,
      slots,
    });

    res.status(201).json({ success: true, data: result });
  };

  editTemplate = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const templateId = parseValidUUID(
      req.params.id,
      "Template ID is required",
      "Invalid template ID",
    );

    const data = editTimeTableTemplateSchema.parse(req.body);

    const slots = data.slots?.map((slot, index) => ({
      ...slot,
      sequence: slot.sequence ?? index + 1,
    }));

    const result = await this.editTimeTableTemplateUseCase.execute(
      templateId,
      {
        name: data.name,
        offDays: data.offDays,
        ...(slots !== undefined && { slots }),
      },
      req.user.schoolId,
    );

    res.status(200).json({ success: true, data: result });
  };

  deleteTemplate = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const templateId = parseValidUUID(
      req.params.id,
      "Template ID is required",
      "Invalid template ID",
    );

    const result = await this.deleteTimeTableTemplateUseCase.execute(
      templateId,
      req.user.schoolId,
    );

    res.status(200).json({ success: true, data: result });
  };

  getClassroomEntries = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const classroomId = parseValidUUID(
      req.params.classroomId,
      "Classroom ID is required",
      "Invalid classroom ID",
    );

    const { dayOfTheWeek } = getClassroomEntriesQuerySchema.parse(req.query);

    const result = await this.getClassroomTimeTableEntriesUseCase.execute(
      classroomId,
      {
        userId: req.user.id,
        role: req.user.role,
        schoolId: req.user.schoolId,
      },
      dayOfTheWeek,
    );

    res.status(200).json({ success: true, data: result });
  };

  getMyTimeTable = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const { dayOfTheWeek } = getClassroomEntriesQuerySchema.parse(req.query);

    const result = await this.getMyTimeTableUseCase.execute(
      req.user.id,
      req.user.schoolId,
      dayOfTheWeek,
    );

    res.status(200).json({ success: true, data: result });
  };

  getOffDays = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const result = await this.getSchoolOffDaysUseCase.execute(
      req.user.schoolId,
    );

    res.status(200).json({ success: true, data: result });
  };

  createEntry = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const classroomId = parseValidUUID(
      req.params.classroomId,
      "Classroom ID is required",
      "Invalid classroom ID",
    );

    const data = createTimeTableEntrySchema.parse(req.body);

    const result = await this.createTimeTableEntryUseCase.execute(
      {
        classroomId,
        dayOfTheWeek: data.dayOfTheWeek,
        timeSlotId: data.timeSlotId,
        teachingAssignmentId: data.teachingAssignmentId,
      },
      {
        userId: req.user.id,
        role: req.user.role,
        schoolId: req.user.schoolId,
      },
    );

    res.status(200).json({ success: true, data: result });
  };
}
