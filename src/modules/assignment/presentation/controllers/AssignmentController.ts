import { Request, Response } from "express";
import AppError from "../../../../shared/application/AppError.js";
import { parseValidUUID } from "../../../../shared/presentation/utils/requestParsers.js";
import CreateAssignment from "../../application/use-cases/CreateAssignment.js";
import EditAssignment from "../../application/use-cases/EditAssignment.js";
import GetAssignmentById from "../../application/use-cases/GetAssignmentById.js";
import GetAssignments from "../../application/use-cases/GetAssignments.js";
import GetStudentAssignmentById from "../../application/use-cases/GetStudentAssignmentById.js";
import GetStudentAssignments from "../../application/use-cases/GetStudentAssignments.js";
import {
  createAssignmentSchema,
  editAssignmentSchema,
  getAssignmentsQuerySchema,
} from "../validators/assignmentSchema.js";

export default class AssignmentController {
  constructor(
    private readonly getAssignmentsUseCase: GetAssignments,
    private readonly getAssignmentByIdUseCase: GetAssignmentById,
    private readonly createAssignmentUseCase: CreateAssignment,
    private readonly editAssignmentUseCase: EditAssignment,
    private readonly getStudentAssignmentsUseCase: GetStudentAssignments,
    private readonly getStudentAssignmentByIdUseCase: GetStudentAssignmentById,
  ) {}

  getAssignments = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const { teachingAssignmentId, status } = getAssignmentsQuerySchema.parse(
      req.query,
    );

    const result = await this.getAssignmentsUseCase.execute({
      teacherId: req.user.id,
      teachingAssignmentId,
      status,
    });

    res.status(200).json({ success: true, data: result });
  };

  getMyAssignments = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const result = await this.getStudentAssignmentsUseCase.execute(req.user.id);

    res.status(200).json({ success: true, data: result });
  };

  getMyAssignmentById = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const assignmentId = parseValidUUID(
      req.params.id,
      "Assignment ID is required",
      "Invalid assignment ID",
    );

    const result = await this.getStudentAssignmentByIdUseCase.execute(
      assignmentId,
      req.user.id,
    );

    res.status(200).json({ success: true, data: result });
  };

  getAssignmentById = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const assignmentId = parseValidUUID(
      req.params.id,
      "Assignment ID is required",
      "Invalid assignment ID",
    );

    const result = await this.getAssignmentByIdUseCase.execute(
      assignmentId,
      req.user.id,
    );

    res.status(200).json({ success: true, data: result });
  };

  createAssignment = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const data = createAssignmentSchema.parse(req.body);

    const result = await this.createAssignmentUseCase.execute({
      teacherId: req.user.id,
      ...data,
    });

    res.status(201).json({ success: true, data: result });
  };

  editAssignment = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const assignmentId = parseValidUUID(
      req.params.id,
      "Assignment ID is required",
      "Invalid assignment ID",
    );

    const data = editAssignmentSchema.parse(req.body);

    const result = await this.editAssignmentUseCase.execute(
      assignmentId,
      data,
      req.user.id,
    );

    res.status(200).json({ success: true, data: result });
  };
}
