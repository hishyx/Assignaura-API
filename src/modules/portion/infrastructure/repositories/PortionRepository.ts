import prisma from "../../../../shared/infrastructure/database/postgresConfig.js";
import {
  CreatePortionRepoDTO,
  EditPortionRepoDTO,
  GetPortionsFilterDTO,
  PortionRecordDTO,
} from "../../application/dtos/portionDto.js";
import { IPortionRepository } from "../../application/interfaces/IPortionRepository.js";

const formatPgTime = (date: Date): string => date.toISOString().slice(11, 16);

const PORTION_SELECT = {
  id: true,
  teachingAssignmentId: true,
  timetableEntryId: true,
  createdBy: true,
  date: true,
  title: true,
  description: true,
  createdAt: true,
  updatedAt: true,
  teachingAssignment: {
    select: {
      id: true,
      schoolId: true,
      teacherId: true,
      teacher: {
        select: {
          id: true,
          name: true,
        },
      },
      subject: {
        select: {
          id: true,
          name: true,
        },
      },
      classroom: {
        select: {
          id: true,
          class: true,
          division: true,
        },
      },
    },
  },
  timetableEntry: {
    select: {
      id: true,
      dayOfTheWeek: true,
      timeSlot: {
        select: {
          id: true,
          name: true,
          startTime: true,
          endTime: true,
          sequence: true,
        },
      },
    },
  },
  attachments: {
    orderBy: { sequence: "asc" as const },
    select: {
      id: true,
      fileName: true,
      fileKey: true,
      mimeType: true,
      fileSize: true,
      sequence: true,
      createdAt: true,
    },
  },
} as const;

type PrismaPortionRecord = {
  id: string;
  teachingAssignmentId: string;
  timetableEntryId: string | null;
  createdBy: string;
  date: Date;
  title: string | null;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  teachingAssignment: {
    id: string;
    schoolId: string;
    teacherId: string;
    teacher: { id: string; name: string };
    subject: { id: string; name: string };
    classroom: { id: string; class: string; division: string };
  };
  timetableEntry: {
    id: string;
    dayOfTheWeek: string;
    timeSlot: {
      id: string;
      name: string;
      startTime: Date;
      endTime: Date;
      sequence: number;
    };
  } | null;
  attachments: {
    id: string;
    fileName: string;
    fileKey: string;
    mimeType: string;
    fileSize: number;
    sequence: number;
    createdAt: Date;
  }[];
};

const toPortionDTO = (record: PrismaPortionRecord): PortionRecordDTO => ({
  ...record,
  date: record.date.toISOString().slice(0, 10),
  timetableEntry: record.timetableEntry
    ? {
        id: record.timetableEntry.id,
        dayOfTheWeek: record.timetableEntry.dayOfTheWeek,
        timeSlot: {
          ...record.timetableEntry.timeSlot,
          startTime: formatPgTime(record.timetableEntry.timeSlot.startTime),
          endTime: formatPgTime(record.timetableEntry.timeSlot.endTime),
        },
      }
    : null,
});

export default class PortionRepository implements IPortionRepository {
  getTeacherTeachingAssignmentScope = async (
    teachingAssignmentId: string,
    teacherId: string,
    schoolId: string,
  ): Promise<{ id: string; schoolId: string; classroomId: string } | null> => {
    return prisma.teachingAssignment.findFirst({
      where: {
        id: teachingAssignmentId,
        teacherId,
        schoolId,
      },
      select: {
        id: true,
        schoolId: true,
        classroomId: true,
      },
    });
  };

  getTimetableEntryTeachingAssignmentId = async (
    timetableEntryId: string,
  ): Promise<string | null> => {
    const entry = await prisma.timeTableEntry.findUnique({
      where: { id: timetableEntryId },
      select: { teachingAssignmentId: true },
    });

    return entry?.teachingAssignmentId ?? null;
  };

  portionExistsForEntryAndDate = async (
    timetableEntryId: string,
    date: Date,
    excludePortionId?: string,
  ): Promise<boolean> => {
    const existing = await prisma.portion.findFirst({
      where: {
        timetableEntryId,
        date,
        ...(excludePortionId !== undefined && {
          id: { not: excludePortionId },
        }),
      },
      select: { id: true },
    });

    return Boolean(existing);
  };

  createPortion = async (
    data: CreatePortionRepoDTO,
  ): Promise<PortionRecordDTO> => {
    const created = await prisma.portion.create({
      data: {
        teachingAssignmentId: data.teachingAssignmentId,
        timetableEntryId: data.timetableEntryId ?? null,
        createdBy: data.createdBy,
        date: data.date,
        title: data.title ?? null,
        description: data.description,
        ...(data.attachments?.length && {
          attachments: {
            create: data.attachments,
          },
        }),
      },
      select: PORTION_SELECT,
    });

    return toPortionDTO(created);
  };

  getPortionById = async (id: string): Promise<PortionRecordDTO | null> => {
    const portion = await prisma.portion.findUnique({
      where: { id },
      select: PORTION_SELECT,
    });

    return portion ? toPortionDTO(portion) : null;
  };

  editPortion = async (
    id: string,
    data: EditPortionRepoDTO,
  ): Promise<PortionRecordDTO> => {
    const updated = await prisma.$transaction(async (tx) => {
      if (data.attachmentsToRemove?.length) {
        await tx.portionAttachment.deleteMany({
          where: {
            portionId: id,
            id: { in: data.attachmentsToRemove },
          },
        });
      }

      return tx.portion.update({
        where: { id },
        data: {
          ...(data.title !== undefined && { title: data.title }),
          ...(data.description !== undefined && {
            description: data.description,
          }),
          ...(data.date !== undefined && { date: data.date }),
          ...(data.timetableEntryId !== undefined && {
            timetableEntryId: data.timetableEntryId,
          }),
          ...(data.attachments?.length && {
            attachments: {
              create: data.attachments,
            },
          }),
        },
        select: PORTION_SELECT,
      });
    });

    return toPortionDTO(updated);
  };

  getPortions = async (
    filter: GetPortionsFilterDTO,
  ): Promise<PortionRecordDTO[]> => {
    const portions = await prisma.portion.findMany({
      where: {
        ...(filter.teachingAssignmentId !== undefined && {
          teachingAssignmentId: filter.teachingAssignmentId,
        }),
        ...(filter.timetableEntryId !== undefined && {
          timetableEntryId: filter.timetableEntryId,
        }),
        ...(filter.startDate !== undefined &&
          filter.endDate !== undefined && {
            date: {
              gte: filter.startDate,
              lte: filter.endDate,
            },
          }),
        teachingAssignment: {
          schoolId: filter.schoolId,
          ...(filter.teacherId !== undefined && {
            teacherId: filter.teacherId,
          }),
          ...(filter.subjectId !== undefined && {
            subjectId: filter.subjectId,
          }),
          ...(filter.classroomId !== undefined && {
            classroomId: filter.classroomId,
          }),
          ...(filter.classroomIds !== undefined && {
            classroomId: { in: filter.classroomIds },
          }),
        },
      },
      select: PORTION_SELECT,
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    });

    return portions.map(toPortionDTO);
  };

  getClassroomAuthInfo = async (
    classroomId: string,
  ): Promise<{ schoolId: string; classTeacherId: string | null } | null> => {
    return prisma.classRoom.findUnique({
      where: { id: classroomId },
      select: {
        schoolId: true,
        classTeacherId: true,
      },
    });
  };

  getStudentActiveClassroomIds = async (
    studentId: string,
    schoolId: string,
  ): Promise<string[]> => {
    const enrollments = await prisma.studentEnrollment.findMany({
      where: {
        studentId,
        schoolId,
        status: "ACTIVE",
      },
      select: { classroomId: true },
    });

    return enrollments.map((e) => e.classroomId);
  };
}
