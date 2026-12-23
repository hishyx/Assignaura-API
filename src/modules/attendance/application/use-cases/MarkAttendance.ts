import AppError from "../../../../shared/application/AppError.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import {
  AttendanceRecordDTO,
  AttendanceRequester,
  MarkAttendanceInputDTO,
} from "../dtos/attendanceDto.js";
import { IAttendanceRepository } from "../interfaces/IAttendanceRepository.js";
import {
  getLocalTodayDateString,
  toUtcDateOnly,
} from "../utils/attendanceDate.js";

export default class MarkAttendance {
  constructor(
    private readonly attendanceRepo: Pick<
      IAttendanceRepository,
      | "getClassroomScope"
      | "isStudentEnrolledInClassroom"
      | "markStudentAttendance"
    >,
  ) {}

  execute = async (
    data: MarkAttendanceInputDTO,
    requester: AttendanceRequester,
  ): Promise<AttendanceRecordDTO> => {
    if (data.date > getLocalTodayDateString()) {
      throw new AppError("Attendance date cannot be in the future", 400);
    }

    const classroom = await this.attendanceRepo.getClassroomScope(
      data.classroomId,
    );

    if (!classroom) {
      throw new AppError("Classroom not found", 404);
    }

    if (classroom.schoolId !== requester.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    if (!classroom.isActive) {
      throw new AppError(
        "Cannot mark attendance for an inactive classroom",
        400,
      );
    }

    if (
      requester.role === UserRoles.TEACHER &&
      classroom.classTeacherId !== requester.userId
    ) {
      throw new AppError(
        "Only the class teacher or school admin can mark attendance for this student",
        403,
      );
    }

    const isEnrolled = await this.attendanceRepo.isStudentEnrolledInClassroom(
      data.studentId,
      data.classroomId,
      requester.schoolId,
    );

    if (!isEnrolled) {
      throw new AppError(
        "Active enrolled student not found in this classroom",
        404,
      );
    }

    return this.attendanceRepo.markStudentAttendance({
      classroomId: data.classroomId,
      studentId: data.studentId,
      date: toUtcDateOnly(data.date),
      status: data.status,
      remarks: data.remarks,
      markedBy: requester.userId,
    });
  };
}
