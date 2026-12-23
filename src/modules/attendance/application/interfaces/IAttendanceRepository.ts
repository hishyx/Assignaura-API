import {
  AttendanceRecordDTO,
  ClassroomAttendanceSheetDTO,
  MarkAttendanceRepoDTO,
  StudentMonthlyAttendanceDTO,
} from "../dtos/attendanceDto.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";

export interface AttendanceClassroomScopeDTO {
  id: string;
  schoolId: string;
  classTeacherId: string | null;
  isActive: boolean;
}

export interface AttendanceStudentScopeDTO {
  id: string;
  name: string;
  admissionNumber: string | null;
  profilePicUrl: string | null;
  role: UserRoles;
  schoolId: string | null;
  enrollments: {
    classroomId: string;
    classroom: {
      id: string;
      class: string;
      division: string;
      classTeacherId: string | null;
    };
  }[];
}

export interface IAttendanceRepository {
  getClassroomScope(
    classroomId: string,
  ): Promise<AttendanceClassroomScopeDTO | null>;
  getStudentScope(studentId: string): Promise<AttendanceStudentScopeDTO | null>;
  isStudentEnrolledInClassroom(
    studentId: string,
    classroomId: string,
    schoolId: string,
  ): Promise<boolean>;
  markStudentAttendance(
    data: MarkAttendanceRepoDTO,
  ): Promise<AttendanceRecordDTO>;
  getClassroomAttendance(
    classroomId: string,
    schoolId: string,
    date: Date,
  ): Promise<ClassroomAttendanceSheetDTO>;
  getStudentMonthlyAttendance(params: {
    student: AttendanceStudentScopeDTO;
    schoolId: string;
    month: string;
    startDate: Date;
    endDate: Date;
    classroomId?: string;
  }): Promise<StudentMonthlyAttendanceDTO>;
}
