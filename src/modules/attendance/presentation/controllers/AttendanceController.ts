import { Request, Response } from "express";
import AppError from "../../../../shared/application/AppError.js";
import { parseValidUUID } from "../../../../shared/presentation/utils/requestParsers.js";
import GetClassroomAttendance from "../../application/use-cases/GetClassroomAttendance.js";
import GetStudentAttendance from "../../application/use-cases/GetStudentAttendance.js";
import MarkAttendance from "../../application/use-cases/MarkAttendance.js";
import {
  getClassroomAttendanceQuerySchema,
  getStudentAttendanceQuerySchema,
  markAttendanceSchema,
} from "../validators/attendanceSchema.js";

export default class AttendanceController {
  constructor(
    private readonly getClassroomAttendanceUseCase: GetClassroomAttendance,
    private readonly getStudentAttendanceUseCase: GetStudentAttendance,
    private readonly markAttendanceUseCase: MarkAttendance,
  ) {}

  getClassroomAttendance = async (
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

    const { date } = getClassroomAttendanceQuerySchema.parse(req.query);

    const result = await this.getClassroomAttendanceUseCase.execute(
      classroomId,
      {
        userId: req.user.id,
        role: req.user.role,
        schoolId: req.user.schoolId,
      },
      date,
    );

    res.status(200).json({ success: true, data: result });
  };

  getStudentAttendance = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const studentId = parseValidUUID(
      req.params.studentId,
      "Student ID is required",
      "Invalid student ID",
    );

    const { month, classroomId } = getStudentAttendanceQuerySchema.parse(
      req.query,
    );

    const result = await this.getStudentAttendanceUseCase.execute(
      studentId,
      {
        userId: req.user.id,
        role: req.user.role,
        schoolId: req.user.schoolId,
      },
      { month, classroomId },
    );

    res.status(200).json({ success: true, data: result });
  };

  markAttendance = async (req: Request, res: Response): Promise<void> => {
    if (!req.user?.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const classroomId = parseValidUUID(
      req.params.classroomId,
      "Classroom ID is required",
      "Invalid classroom ID",
    );

    const studentId = parseValidUUID(
      req.params.studentId,
      "Student ID is required",
      "Invalid student ID",
    );

    const data = markAttendanceSchema.parse(req.body);

    const result = await this.markAttendanceUseCase.execute(
      {
        classroomId,
        studentId,
        date: data.date,
        status: data.status,
        remarks: data.remarks,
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
