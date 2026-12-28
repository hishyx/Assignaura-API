import { Request, Response } from "express";
import AppError from "../../../../shared/application/AppError.js";
import {
  extractImageBuffers,
  parseJsonField,
  parseOptionalBoolean,
  parseValidUUID,
} from "../../../../shared/presentation/utils/requestParsers.js";
import { CreateSchool } from "../../application/use-cases/createSchool.js";
import { CreateSchoolRequest } from "../../application/use-cases/createSchoolRequest.js";
import { DeleteSchool } from "../../application/use-cases/deleteSchool.js";
import { EditSchool } from "../../application/use-cases/editSchool.js";
import { GetAllSchools } from "../../application/use-cases/getAllSchools.js";
import { GetSchoolInfo } from "../../application/use-cases/getSchoolInfo.js";
import { GetSchoolRequests } from "../../application/use-cases/getSchoolRequests.js";
import {
  editSchoolSchema,
  newSchoolSchema,
  schoolRequestSchema,
} from "../validators/schoolSchema.js";

export class SchoolController {
  constructor(
    private createSchoolUseCase: CreateSchool,
    private getSchoolInfoUseCase: GetSchoolInfo,
    private getAllSchoolsUseCase: GetAllSchools,
    private editSchoolUseCase: EditSchool,
    private deleteSchoolUseCase: DeleteSchool,
    private createSchoolRequestUseCase: CreateSchoolRequest,
    private getSchoolRequestsUseCase: GetSchoolRequests,
  ) {}

  createSchool = async (req: Request, res: Response): Promise<void> => {
    const adminPayload = parseJsonField(
      req.body?.admin,
      "Invalid admin JSON payload",
    );
    const { logo, banner } = extractImageBuffers(req);

    const data = newSchoolSchema.parse({
      ...req.body,
      admin: adminPayload,
      logo,
      banner,
    });

    const result = await this.createSchoolUseCase.execute(data);

    res.status(201).json({
      success: true,
      data: result,
    });
  };

  getSchoolInfo = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const schoolId = parseValidUUID(
      req.params.id,
      "School ID is required",
      "Invalid school ID",
    );

    const userId = parseValidUUID(
      req.user.id,
      "User ID is required",
      "Invalid user ID",
      401,
    );

    const result = await this.getSchoolInfoUseCase.execute(
      schoolId,
      userId,
      req.user.role,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  getAllSchools = async (req: Request, res: Response): Promise<void> => {
    const result = await this.getAllSchoolsUseCase.execute();

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  editSchool = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const schoolId = parseValidUUID(
      req.params.id,
      "School ID is required",
      "Invalid school ID",
    );

    const userId = parseValidUUID(
      req.user.id,
      "User ID is required",
      "Invalid user ID",
      401,
    );

    const { logo, banner } = extractImageBuffers(req);

    const data = editSchoolSchema.parse({
      name: req.body?.name,
      schoolCode: req.body?.schoolCode,
      defaultPassword: req.body?.defaultPassword,
      logo,
      banner,
      removeLogo: parseOptionalBoolean(req.body?.removeLogo, "removeLogo"),
      removeBanner: parseOptionalBoolean(
        req.body?.removeBanner,
        "removeBanner",
      ),
      isActive: parseOptionalBoolean(req.body?.isActive, "isActive"),
      adminsToRemove: parseJsonField(
        req.body?.adminsToRemove,
        "Invalid adminsToRemove JSON payload",
      ),
      adminsToAdd: parseJsonField(
        req.body?.adminsToAdd,
        "Invalid adminsToAdd JSON payload",
      ),
    });

    const result = await this.editSchoolUseCase.execute(
      userId,
      schoolId,
      data,
      req.user.role,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  deleteSchool = async (req: Request, res: Response): Promise<void> => {
    const schoolId = parseValidUUID(
      req.params.id,
      "School ID is required",
      "Invalid school ID",
    );

    const result = await this.deleteSchoolUseCase.execute(schoolId);

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  createSchoolRequest = async (req: Request, res: Response): Promise<void> => {
    const { email } = schoolRequestSchema.parse(req.body);
    const result = await this.createSchoolRequestUseCase.execute(email);

    res.status(201).json({
      success: true,
      data: result,
    });
  };

  getSchoolRequests = async (req: Request, res: Response): Promise<void> => {
    const result = await this.getSchoolRequestsUseCase.execute();

    res.status(200).json({
      success: true,
      data: result,
    });
  };
}
