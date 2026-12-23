import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import prisma from "../../../../shared/infrastructure/database/postgresConfig.js";
import {
  AttendanceRecordDTO,
  AttendanceStatus,
  ClassroomAttendanceRecordItemDTO,
  ClassroomAttendanceSheetDTO,
  ClassroomAttendanceSummaryDTO,
  MarkAttendanceRepoDTO,
  StudentAttendanceRecordItemDTO,
  StudentAttendanceSummaryDTO,
  StudentMonthlyAttendanceDTO,
} from "../../application/dtos/attendanceDto.js";
import {
  AttendanceClassroomScopeDTO,
  AttendanceStudentScopeDTO,
  IAttendanceRepository,
} from "../../application/interfaces/IAttendanceRepository.js";

const STATUS_SUMMARY_KEY: Record<
  AttendanceStatus,
  keyof Pick<
    ClassroomAttendanceSummaryDTO,
    "present" | "absent" | "late" | "excused"
  >
> = {
  PRESENT: "present",
  ABSENT: "absent",
  LATE: "late",
  EXCUSED: "excused",
};

const ATTENDANCE_RECORD_SELECT = {
  id: true,
  sessionId: true,
  studentId: true,
  status: true,
  remarks: true,
  createdAt: true,
  updatedAt: true,
  session: {
    select: {
      classroomId: true,
      date: true,
      markedBy: true,
    },
  },
  student: {
    select: {
      id: true,
      name: true,
      admissionNumber: true,
      profilePicUrl: true,
    },
  },
} as const;

type PrismaAttendanceRecord = {
  id: string;
  sessionId: string;
  studentId: string;
  status: string;
  remarks: string | null;
  createdAt: Date;
  updatedAt: Date;
  session: {
    classroomId: string;
    date: Date;
    markedBy: string;
  };
  student: {
    id: string;
    name: string;
    admissionNumber: string | null;
    profilePicUrl: string | null;
  };
};

const toAttendanceRecordDTO = (
  record: PrismaAttendanceRecord,
): AttendanceRecordDTO => ({
  id: record.id,
  sessionId: record.sessionId,
  classroomId: record.session.classroomId,
  date: record.session.date.toISOString().slice(0, 10),
  studentId: record.studentId,
  status: record.status as AttendanceStatus,
  remarks: record.remarks,
  markedBy: record.session.markedBy,
  createdAt: record.createdAt,
  updatedAt: record.updatedAt,
  student: record.student,
});

export default class AttendanceRepository implements IAttendanceRepository {
  getClassroomScope = async (
    classroomId: string,
  ): Promise<AttendanceClassroomScopeDTO | null> => {
    return prisma.classRoom.findUnique({
      where: { id: classroomId },
      select: {
        id: true,
        schoolId: true,
        classTeacherId: true,
        isActive: true,
      },
    });
  };

  getStudentScope = async (
    studentId: string,
  ): Promise<AttendanceStudentScopeDTO | null> => {
    const user = await prisma.user.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        name: true,
        admissionNumber: true,
        profilePicUrl: true,
        role: true,
        schoolId: true,
        enrollments: {
          where: { status: "ACTIVE" },
          orderBy: { createdAt: "desc" },
          select: {
            classroomId: true,
            classroom: {
              select: {
                id: true,
                class: true,
                division: true,
                classTeacherId: true,
              },
            },
          },
        },
      },
    });

    if (!user) return null;

    return {
      ...user,
      role: user.role as UserRoles,
    };
  };

  isStudentEnrolledInClassroom = async (
    studentId: string,
    classroomId: string,
    schoolId: string,
  ): Promise<boolean> => {
    const enrollment = await prisma.studentEnrollment.findFirst({
      where: {
        studentId,
        classroomId,
        schoolId,
        status: "ACTIVE",
        student: {
          isActive: true,
          role: UserRoles.STUDENT,
        },
      },
      select: { id: true },
    });

    return Boolean(enrollment);
  };

  markStudentAttendance = async (
    data: MarkAttendanceRepoDTO,
  ): Promise<AttendanceRecordDTO> => {
    const record = await prisma.$transaction(async (tx) => {
      const session = await tx.attendanceSession.upsert({
        where: {
          classroomId_date: {
            classroomId: data.classroomId,
            date: data.date,
          },
        },
        update: {
          markedBy: data.markedBy,
        },
        create: {
          classroomId: data.classroomId,
          date: data.date,
          markedBy: data.markedBy,
        },
        select: { id: true },
      });

      return tx.attendanceRecord.upsert({
        where: {
          sessionId_studentId: {
            sessionId: session.id,
            studentId: data.studentId,
          },
        },
        update: {
          status: data.status,
          ...(data.remarks !== undefined && { remarks: data.remarks }),
        },
        create: {
          sessionId: session.id,
          studentId: data.studentId,
          status: data.status,
          remarks: data.remarks ?? null,
        },
        select: ATTENDANCE_RECORD_SELECT,
      });
    });

    return toAttendanceRecordDTO(record);
  };

  getClassroomAttendance = async (
    classroomId: string,
    schoolId: string,
    date: Date,
  ): Promise<ClassroomAttendanceSheetDTO> => {
    const [enrollments, session] = await Promise.all([
      prisma.studentEnrollment.findMany({
        where: {
          classroomId,
          schoolId,
          status: "ACTIVE",
          student: {
            isActive: true,
            role: UserRoles.STUDENT,
          },
        },
        select: {
          student: {
            select: {
              id: true,
              name: true,
              admissionNumber: true,
              profilePicUrl: true,
            },
          },
        },
        orderBy: [{ student: { name: "asc" } }],
      }),
      prisma.attendanceSession.findUnique({
        where: {
          classroomId_date: {
            classroomId,
            date,
          },
        },
        select: {
          id: true,
          markedBy: true,
          records: {
            select: {
              id: true,
              studentId: true,
              status: true,
              remarks: true,
              updatedAt: true,
            },
          },
        },
      }),
    ]);

    const recordByStudentId = new Map(
      (session?.records ?? []).map((record) => [record.studentId, record]),
    );

    const summary: ClassroomAttendanceSummaryDTO = {
      totalStudents: enrollments.length,
      marked: 0,
      unmarked: 0,
      present: 0,
      absent: 0,
      late: 0,
      excused: 0,
    };

    const records: ClassroomAttendanceRecordItemDTO[] = enrollments.map(
      ({ student }) => {
        const record = recordByStudentId.get(student.id);
        const status = (record?.status as AttendanceStatus | undefined) ?? null;

        if (status) {
          summary.marked += 1;
          summary[STATUS_SUMMARY_KEY[status]] += 1;
        } else {
          summary.unmarked += 1;
        }

        return {
          studentId: student.id,
          name: student.name,
          admissionNumber: student.admissionNumber,
          profilePicUrl: student.profilePicUrl,
          recordId: record?.id ?? null,
          status,
          remarks: record?.remarks ?? null,
          updatedAt: record?.updatedAt ?? null,
        };
      },
    );

    return {
      sessionId: session?.id ?? null,
      classroomId,
      date: date.toISOString().slice(0, 10),
      markedBy: session?.markedBy ?? null,
      summary,
      records,
    };
  };

  getStudentMonthlyAttendance = async ({
    student,
    schoolId,
    month,
    startDate,
    endDate,
    classroomId,
  }: {
    student: AttendanceStudentScopeDTO;
    schoolId: string;
    month: string;
    startDate: Date;
    endDate: Date;
    classroomId?: string;
  }): Promise<StudentMonthlyAttendanceDTO> => {
    const rows = await prisma.attendanceRecord.findMany({
      where: {
        studentId: student.id,
        session: {
          classroom: { schoolId },
          ...(classroomId !== undefined && { classroomId }),
          date: {
            gte: startDate,
            lte: endDate,
          },
        },
      },
      select: {
        id: true,
        sessionId: true,
        status: true,
        remarks: true,
        updatedAt: true,
        session: {
          select: {
            classroomId: true,
            date: true,
          },
        },
      },
      orderBy: [{ session: { date: "asc" } }],
    });

    const counts: Record<
      "present" | "absent" | "late" | "excused",
      number
    > = {
      present: 0,
      absent: 0,
      late: 0,
      excused: 0,
    };

    const records: StudentAttendanceRecordItemDTO[] = rows.map((row) => {
      const status = row.status as AttendanceStatus;
      counts[STATUS_SUMMARY_KEY[status]] += 1;

      return {
        id: row.id,
        sessionId: row.sessionId,
        classroomId: row.session.classroomId,
        date: row.session.date.toISOString().slice(0, 10),
        status,
        remarks: row.remarks,
        updatedAt: row.updatedAt,
      };
    });

    const totalMarked = records.length;
    const attendancePercentage =
      totalMarked > 0
        ? Math.round(((counts.present + counts.late) / totalMarked) * 10000) /
          100
        : 0;

    const summary: StudentAttendanceSummaryDTO = {
      totalMarked,
      ...counts,
      attendancePercentage,
    };

    const activeClassroom = classroomId
      ? student.enrollments.find((e) => e.classroomId === classroomId)
          ?.classroom
      : student.enrollments[0]?.classroom;

    return {
      student: {
        id: student.id,
        name: student.name,
        admissionNumber: student.admissionNumber,
        profilePicUrl: student.profilePicUrl,
        classroom: activeClassroom
          ? {
              id: activeClassroom.id,
              class: activeClassroom.class,
              division: activeClassroom.division,
            }
          : null,
      },
      month,
      summary,
      records,
    };
  };
}
