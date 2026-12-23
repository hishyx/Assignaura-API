import UserRoles from "../../../../shared/domain/enums/UserRoles.js";

export type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";

export interface AttendanceRequester {
  userId: string;
  role: UserRoles;
  schoolId: string;
}

export interface MarkAttendanceInputDTO {
  classroomId: string;
  studentId: string;
  date: string;
  status: AttendanceStatus;
  remarks?: string | null;
}

export interface MarkAttendanceRepoDTO {
  classroomId: string;
  studentId: string;
  date: Date;
  status: AttendanceStatus;
  remarks?: string | null;
  markedBy: string;
}

export interface AttendanceRecordDTO {
  id: string;
  sessionId: string;
  classroomId: string;
  date: string;
  studentId: string;
  status: AttendanceStatus;
  remarks: string | null;
  markedBy: string;
  createdAt: Date;
  updatedAt: Date;
  student: {
    id: string;
    name: string;
    admissionNumber: string | null;
    profilePicUrl: string | null;
  };
}

export interface ClassroomAttendanceRecordItemDTO {
  studentId: string;
  name: string;
  admissionNumber: string | null;
  profilePicUrl: string | null;
  recordId: string | null;
  status: AttendanceStatus | null;
  remarks: string | null;
  updatedAt: Date | null;
}

export interface ClassroomAttendanceSummaryDTO {
  totalStudents: number;
  marked: number;
  unmarked: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
}

export interface ClassroomAttendanceSheetDTO {
  sessionId: string | null;
  classroomId: string;
  date: string;
  markedBy: string | null;
  summary: ClassroomAttendanceSummaryDTO;
  records: ClassroomAttendanceRecordItemDTO[];
}

export interface StudentAttendanceRecordItemDTO {
  id: string;
  sessionId: string;
  classroomId: string;
  date: string;
  status: AttendanceStatus;
  remarks: string | null;
  updatedAt: Date;
}

export interface StudentAttendanceSummaryDTO {
  totalMarked: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  attendancePercentage: number;
}

export interface StudentMonthlyAttendanceDTO {
  student: {
    id: string;
    name: string;
    admissionNumber: string | null;
    profilePicUrl: string | null;
    classroom: {
      id: string;
      class: string;
      division: string;
    } | null;
  };
  month: string;
  summary: StudentAttendanceSummaryDTO;
  records: StudentAttendanceRecordItemDTO[];
}
