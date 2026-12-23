import AppError from "../../../../shared/application/AppError.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import {
  AttendanceRequester,
  StudentMonthlyAttendanceDTO,
} from "../dtos/attendanceDto.js";
import { IAttendanceRepository } from "../interfaces/IAttendanceRepository.js";
import {
  getLocalCurrentMonthString,
  getMonthUtcRange,
} from "../utils/attendanceDate.js";

export default class GetStudentAttendance {
  constructor(
    private readonly attendanceRepo: Pick<
      IAttendanceRepository,
      "getStudentScope" | "getStudentMonthlyAttendance"
    >,
  ) {}

  execute = async (
    studentId: string,
    requester: AttendanceRequester,
    query: { month?: string; classroomId?: string },
  ): Promise<StudentMonthlyAttendanceDTO> => {
    const student = await this.attendanceRepo.getStudentScope(studentId);

    if (!student || student.role !== UserRoles.STUDENT) {
      throw new AppError("Student not found", 404);
    }

    if (student.schoolId !== requester.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    if (requester.role === UserRoles.STUDENT) {
      if (studentId !== requester.userId) {
        throw new AppError("Forbidden", 403);
      }
    } else if (requester.role === UserRoles.TEACHER) {
      const relevantEnrollments = query.classroomId
        ? student.enrollments.filter((e) => e.classroomId === query.classroomId)
        : student.enrollments;

      const isClassTeacher = relevantEnrollments.some(
        (e) => e.classroom.classTeacherId === requester.userId,
      );

      if (!isClassTeacher) {
        throw new AppError(
          "Only the student's class teacher can view their attendance",
          403,
        );
      }
    }

    const month = query.month ?? getLocalCurrentMonthString();
    const { startDate, endDate } = getMonthUtcRange(month);

    return this.attendanceRepo.getStudentMonthlyAttendance({
      student,
      schoolId: requester.schoolId,
      month,
      startDate,
      endDate,
      classroomId: query.classroomId,
    });
  };
}
