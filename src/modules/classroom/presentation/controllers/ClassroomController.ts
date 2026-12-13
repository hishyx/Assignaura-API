import { Request, Response } from "express";
import AppError from "../../../../shared/application/AppError.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { parseValidUUID } from "../../../../shared/presentation/utils/requestParsers.js";
import CreateClassroom from "../../application/use-cases/CreateClassroom.js";
import DeleteClassroom from "../../application/use-cases/DeleteClassroom.js";
import EditClassroom from "../../application/use-cases/EditClassroom.js";
import GetClassroomById from "../../application/use-cases/GetClassroomById.js";
import GetClassrooms from "../../application/use-cases/GetClassrooms.js";
import {
  createClassroomSchema,
  editClassroomSchema,
  getClassroomsQuerySchema,
} from "../validators/classroomSchema.js";

export default class ClassroomController {
  constructor(
    private readonly getClassroomsUseCase: GetClassrooms,
    private readonly getClassroomByIdUseCase: GetClassroomById,
    private readonly createClassroomUseCase: CreateClassroom,
    private readonly editClassroomUseCase: EditClassroom,
    private readonly deleteClassroomUseCase: DeleteClassroom,
  ) {}

  getClassrooms = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const { academicYearId, classTeacherId, isActive } =
      getClassroomsQuerySchema.parse(req.query);

    const isTeacher = req.user.role === UserRoles.TEACHER;

    if (isTeacher && classTeacherId && classTeacherId !== req.user.id) {
      throw new AppError("Forbidden", 403);
    }

    const result = await this.getClassroomsUseCase.execute({
      schoolId: req.user.schoolId,
      academicYearId,
      classTeacherId: isTeacher ? req.user.id : classTeacherId,
      isActive,
    });

    res.status(200).json({ success: true, data: result });
  };

  getClassroomById = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const classroomId = parseValidUUID(
      req.params.id,
      "Classroom ID is required",
      "Invalid classroom ID",
    );

    const result = await this.getClassroomByIdUseCase.execute(classroomId, {
      userId: req.user.id,
      role: req.user.role,
      schoolId: req.user.schoolId,
    });

    res.status(200).json({ success: true, data: result });
  };

  createClassroom = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const data = createClassroomSchema.parse(req.body);

    const result = await this.createClassroomUseCase.execute({
      class: data.class,
      division: data.division,
      schoolId: req.user.schoolId,
      classTeacherId: data.classTeacherId,
    });

    res.status(201).json({ success: true, data: result });
  };

  editClassroom = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const classroomId = parseValidUUID(
      req.params.id,
      "Classroom ID is required",
      "Invalid classroom ID",
    );

    const data = editClassroomSchema.parse(req.body);

    const result = await this.editClassroomUseCase.execute(
      classroomId,
      data,
      req.user.schoolId,
    );

    res.status(200).json({ success: true, data: result });
  };

  deleteClassroom = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const classroomId = parseValidUUID(
      req.params.id,
      "Classroom ID is required",
      "Invalid classroom ID",
    );

    const result = await this.deleteClassroomUseCase.execute(
      classroomId,
      req.user.schoolId,
    );

    res.status(200).json({ success: true, data: result });
  };
}
