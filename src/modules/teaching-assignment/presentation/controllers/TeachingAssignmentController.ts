import { Request, Response } from "express";
import AppError from "../../../../shared/application/AppError.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { parseValidUUID } from "../../../../shared/presentation/utils/requestParsers.js";
import CreateTeachingAssignment from "../../application/use-cases/CreateTeachingAssignment.js";
import DeleteTeachingAssignment from "../../application/use-cases/DeleteTeachingAssignment.js";
import EditTeachingAssignment from "../../application/use-cases/EditTeachingAssignment.js";
import GetTeachingAssignments from "../../application/use-cases/GetTeachingAssignments.js";
import {
  createTeachingAssignmentSchema,
  editTeachingAssignmentSchema,
  getTeachingAssignmentsQuerySchema,
} from "../validators/teachingAssignmentSchema.js";

export default class TeachingAssignmentController {
  constructor(
    private readonly getTeachingAssignmentsUseCase: GetTeachingAssignments,
    private readonly createTeachingAssignmentUseCase: CreateTeachingAssignment,
    private readonly editTeachingAssignmentUseCase: EditTeachingAssignment,
    private readonly deleteTeachingAssignmentUseCase: DeleteTeachingAssignment,
  ) {}

  getTeachingAssignments = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const { teacherId, subjectId, classroomId } =
      getTeachingAssignmentsQuerySchema.parse(req.query);

    const resolvedTeacherId =
      req.user.role === UserRoles.TEACHER ? req.user.id : teacherId;

    const result = await this.getTeachingAssignmentsUseCase.execute({
      schoolId: req.user.schoolId,
      teacherId: resolvedTeacherId,
      subjectId,
      classroomId,
    });

    res.status(200).json({ success: true, data: result });
  };

  createTeachingAssignment = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const data = createTeachingAssignmentSchema.parse(req.body);

    const result = await this.createTeachingAssignmentUseCase.execute({
      schoolId: req.user.schoolId,
      teacherId: data.teacherId,
      subjectId: data.subjectId,
      classroomId: data.classroomId,
    });

    res.status(201).json({ success: true, data: result });
  };

  editTeachingAssignment = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const assignmentId = parseValidUUID(
      req.params.id,
      "Teaching assignment ID is required",
      "Invalid teaching assignment ID",
    );

    const data = editTeachingAssignmentSchema.parse(req.body);

    const result = await this.editTeachingAssignmentUseCase.execute(
      assignmentId,
      data,
      req.user.schoolId,
    );

    res.status(200).json({ success: true, data: result });
  };

  deleteTeachingAssignment = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const assignmentId = parseValidUUID(
      req.params.id,
      "Teaching assignment ID is required",
      "Invalid teaching assignment ID",
    );

    const result = await this.deleteTeachingAssignmentUseCase.execute(
      assignmentId,
      req.user.schoolId,
    );

    res.status(200).json({ success: true, data: result });
  };
}
