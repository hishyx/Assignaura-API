import { Request, Response } from "express";
import AppError from "../../../../shared/application/AppError.js";
import { GetInfrastructureHealth } from "../../application/use-cases/GetInfrastructureHealth.js";
import { GetPlatformAnalytics } from "../../application/use-cases/GetPlatformAnalytics.js";
import { GetSchoolAnalytics } from "../../application/use-cases/GetSchoolAnalytics.js";
import { GetStudentAnalytics } from "../../application/use-cases/GetStudentAnalytics.js";
import { GetTeacherAnalytics } from "../../application/use-cases/GetTeacherAnalytics.js";

export class AnalyticsController {
  constructor(
    private getPlatformAnalyticsUseCase: GetPlatformAnalytics,
    private getSchoolAnalyticsUseCase: GetSchoolAnalytics,
    private getTeacherAnalyticsUseCase: GetTeacherAnalytics,
    private getStudentAnalyticsUseCase: GetStudentAnalytics,
    private getInfrastructureHealthUseCase: GetInfrastructureHealth,
  ) {}

  getInfrastructureHealth = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    const result = await this.getInfrastructureHealthUseCase.execute();
    const statusCode = result.status === "healthy" ? 200 : 503;

    res.status(statusCode).json({
      success: result.status === "healthy",
      data: result,
    });
  };

  getPlatformAnalytics = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    const result = await this.getPlatformAnalyticsUseCase.execute();

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  getSchoolAnalytics = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    if (!req.user.schoolId) {
      throw new AppError("School context is required", 400);
    }

    const result = await this.getSchoolAnalyticsUseCase.execute(
      req.user.schoolId,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  getTeacherAnalytics = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    if (!req.user.schoolId) {
      throw new AppError("School context is required", 400);
    }

    const result = await this.getTeacherAnalyticsUseCase.execute(
      req.user.id,
      req.user.schoolId,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  getStudentAnalytics = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const result = await this.getStudentAnalyticsUseCase.execute(req.user.id);

    res.status(200).json({
      success: true,
      data: result,
    });
  };
}
