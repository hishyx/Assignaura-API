import { Request, Response } from "express";
import AppError from "../../../../shared/application/AppError.js";
import { parseValidUUID } from "../../../../shared/presentation/utils/requestParsers.js";
import CreateSubject from "../../application/use-cases/CreateSubject.js";
import DeleteSubject from "../../application/use-cases/DeleteSubject.js";
import EditSubject from "../../application/use-cases/EditSubject.js";
import GetSubjects from "../../application/use-cases/GetSubjects.js";
import {
  createSubjectSchema,
  editSubjectSchema,
  getSubjectsQuerySchema,
} from "../validators/subjectSchema.js";

export default class SubjectController {
  constructor(
    private readonly getSubjectsUseCase: GetSubjects,
    private readonly createSubjectUseCase: CreateSubject,
    private readonly editSubjectUseCase: EditSubject,
    private readonly deleteSubjectUseCase: DeleteSubject,
  ) {}

  getSubjects = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const { isActive } = getSubjectsQuerySchema.parse(req.query);

    const result = await this.getSubjectsUseCase.execute({
      schoolId: req.user.schoolId,
      isActive,
    });

    res.status(200).json({ success: true, data: result });
  };

  createSubject = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const data = createSubjectSchema.parse(req.body);

    const result = await this.createSubjectUseCase.execute({
      name: data.name,
      schoolId: req.user.schoolId,
    });

    res.status(201).json({ success: true, data: result });
  };

  editSubject = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const subjectId = parseValidUUID(
      req.params.id,
      "Subject ID is required",
      "Invalid subject ID",
    );

    const data = editSubjectSchema.parse(req.body);

    const result = await this.editSubjectUseCase.execute(
      subjectId,
      data,
      req.user.schoolId,
    );

    res.status(200).json({ success: true, data: result });
  };

  deleteSubject = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const subjectId = parseValidUUID(
      req.params.id,
      "Subject ID is required",
      "Invalid subject ID",
    );

    const result = await this.deleteSubjectUseCase.execute(
      subjectId,
      req.user.schoolId,
    );

    res.status(200).json({ success: true, data: result });
  };
}
