import AppError from "../../../../shared/application/AppError.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import {
  AttendanceRequester,
  ClassroomAttendanceSheetDTO,
} from "../dtos/attendanceDto.js";
import { IAttendanceRepository } from "../interfaces/IAttendanceRepository.js";
import {
  getLocalTodayDateString,
  toUtcDateOnly,
} from "../utils/attendanceDate.js";

export default class GetClassroomAttendance {
  constructor(
    private readonly attendanceRepo: Pick<
      IAttendanceRepository,
      "getClassroomScope" | "getClassroomAttendance"
    >,
  ) {}

  execute = async (
    classroomId: string,
    requester: AttendanceRequester,
    date?: string,
  ): Promise<ClassroomAttendanceSheetDTO> => {
    const resolvedDate = date ?? getLocalTodayDateString();

    if (resolvedDate > getLocalTodayDateString()) {
      throw new AppError("Attendance date cannot be in the future", 400);
    }

    const classroom = await this.attendanceRepo.getClassroomScope(classroomId);

    if (!classroom) {
      throw new AppError("Classroom not found", 404);
    }

    if (classroom.schoolId !== requester.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    if (
      requester.role === UserRoles.TEACHER &&
      classroom.classTeacherId !== requester.userId
    ) {
      throw new AppError(
        "Only the class teacher or school admin can view attendance for this classroom",
        403,
      );
    }

    return this.attendanceRepo.getClassroomAttendance(
      classroomId,
      requester.schoolId,
      toUtcDateOnly(resolvedDate),
    );
  };
}
