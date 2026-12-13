import { Request, Response } from "express";
import AppError from "../../../../shared/application/AppError.js";
import { parseValidUUID } from "../../../../shared/presentation/utils/requestParsers.js";
import CreateAcademicYear from "../../application/use-cases/CreateAcademicYear.js";
import EditAcademicYear from "../../application/use-cases/EditAcademicYear.js";
import GetAcademicYears from "../../application/use-cases/GetAcademicYears.js";
import {
  createAcademicYearSchema,
  editAcademicYearSchema,
  getAcademicYearsQuerySchema,
} from "../validators/academicYearSchema.js";

export default class AcademicYearController {
  constructor(
    private readonly getAcademicYearsUseCase: GetAcademicYears,
    private readonly createAcademicYearUseCase: CreateAcademicYear,
    private readonly editAcademicYearUseCase: EditAcademicYear,
  ) {}

  getAcademicYears = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const { isCurrent } = getAcademicYearsQuerySchema.parse(req.query);

    const result = await this.getAcademicYearsUseCase.execute({
      schoolId: req.user.schoolId,
      isCurrent,
    });

    res.status(200).json({ success: true, data: result });
  };

  createAcademicYear = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const data = createAcademicYearSchema.parse(req.body);

    const result = await this.createAcademicYearUseCase.execute({
      schoolId: req.user.schoolId,
      name: data.name,
      startDate: data.startDate,
      endDate: data.endDate,
      isCurrent: data.isCurrent,
    });

    res.status(201).json({ success: true, data: result });
  };

  editAcademicYear = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const academicYearId = parseValidUUID(
      req.params.id,
      "Academic year ID is required",
      "Invalid academic year ID",
    );

    const data = editAcademicYearSchema.parse(req.body);

    const result = await this.editAcademicYearUseCase.execute(
      academicYearId,
      data,
      req.user.schoolId,
    );

    res.status(200).json({ success: true, data: result });
  };
}
