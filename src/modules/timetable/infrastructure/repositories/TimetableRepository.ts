import AppError from "../../../../shared/application/AppError.js";
import prisma from "../../../../shared/infrastructure/database/postgresConfig.js";
import {
  CreateTimeTableEntryDTO,
  CreateTimeTableTemplateDTO,
  DayOfWeek,
  EditTimeTableTemplateDTO,
  TimeTableEntryDTO,
  TimeTableSlotType,
  TimeTableTemplateDTO,
} from "../../application/dtos/timetableDto.js";
import {
  ClassroomTimetableScopeDTO,
  ITimetableRepository,
  TeachingAssignmentScopeDTO,
  TimeSlotScopeDTO,
} from "../../application/interfaces/ITimetableRepository.js";

const toPgTime = (timeStr: string): Date => {
  const normalized = timeStr.length === 5 ? `${timeStr}:00` : timeStr;
  return new Date(`1970-01-01T${normalized}.000Z`);
};

const formatPgTime = (date: Date): string => date.toISOString().slice(11, 16);

const SLOT_SELECT = {
  id: true,
  name: true,
  startTime: true,
  endTime: true,
  sequence: true,
  type: true,
} as const;

type PrismaSlotRecord = {
  id: string;
  name: string;
  startTime: Date;
  endTime: Date;
  sequence: number;
  type: string;
};

const toSlotDTO = (slot: PrismaSlotRecord) => ({
  ...slot,
  startTime: formatPgTime(slot.startTime),
  endTime: formatPgTime(slot.endTime),
  type: slot.type as TimeTableSlotType,
});

const TEMPLATE_SELECT = {
  id: true,
  name: true,
  schoolId: true,
  offDays: true,
  createdAt: true,
  updatedAt: true,
  slots: {
    select: SLOT_SELECT,
    orderBy: { sequence: "asc" as const },
  },
} as const;

type PrismaTemplateRecord = {
  id: string;
  name: string;
  schoolId: string;
  offDays: string[];
  createdAt: Date;
  updatedAt: Date;
  slots: PrismaSlotRecord[];
};

const toTemplateDTO = (record: PrismaTemplateRecord): TimeTableTemplateDTO => ({
  ...record,
  offDays: record.offDays as DayOfWeek[],
  slots: record.slots.map(toSlotDTO),
});

const ENTRY_SELECT = {
  id: true,
  timetableId: true,
  dayOfTheWeek: true,
  timeSlotId: true,
  teachingAssignmentId: true,
  timetable: {
    select: {
      classRoomId: true,
      classRoom: {
        select: {
          id: true,
          class: true,
          division: true,
        },
      },
    },
  },
  timeSlot: {
    select: SLOT_SELECT,
  },
  teachingAssignment: {
    select: {
      id: true,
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
    },
  },
} as const;

type PrismaEntryRecord = {
  id: string;
  timetableId: string;
  dayOfTheWeek: string;
  timeSlotId: string;
  teachingAssignmentId: string | null;
  timetable: {
    classRoomId: string;
    classRoom: {
      id: string;
      class: string;
      division: string;
    };
  };
  timeSlot: PrismaSlotRecord;
  teachingAssignment: {
    id: string;
    teacher: {
      id: string;
      name: string;
    };
    subject: {
      id: string;
      name: string;
    };
  } | null;
};

const toEntryDTO = (record: PrismaEntryRecord): TimeTableEntryDTO => ({
  id: record.id,
  timetableId: record.timetableId,
  classroomId: record.timetable.classRoomId,
  classroom: record.timetable.classRoom,
  dayOfTheWeek: record.dayOfTheWeek as DayOfWeek,
  timeSlotId: record.timeSlotId,
  teachingAssignmentId: record.teachingAssignmentId,
  timeSlot: toSlotDTO(record.timeSlot),
  teachingAssignment: record.teachingAssignment,
});

export default class TimetableRepository implements ITimetableRepository {
  templateExists = async (schoolId: string): Promise<boolean> => {
    const existing = await prisma.timeTableTemplate.findUnique({
      where: { schoolId },
      select: { id: true },
    });

    return Boolean(existing);
  };

  getTemplates = async (schoolId: string): Promise<TimeTableTemplateDTO[]> => {
    const templates = await prisma.timeTableTemplate.findMany({
      where: { schoolId },
      select: TEMPLATE_SELECT,
      orderBy: { createdAt: "desc" },
    });

    return templates.map(toTemplateDTO);
  };

  getSchoolOffDays = async (schoolId: string): Promise<DayOfWeek[]> => {
    const template = await prisma.timeTableTemplate.findUnique({
      where: { schoolId },
      select: { offDays: true },
    });

    return (template?.offDays as DayOfWeek[] | undefined) ?? ["SUNDAY"];
  };

  getTemplateById = async (
    id: string,
  ): Promise<TimeTableTemplateDTO | null> => {
    const template = await prisma.timeTableTemplate.findUnique({
      where: { id },
      select: TEMPLATE_SELECT,
    });

    return template ? toTemplateDTO(template) : null;
  };

  createTemplate = async (
    data: CreateTimeTableTemplateDTO,
  ): Promise<TimeTableTemplateDTO> => {
    const created = await prisma.timeTableTemplate.create({
      data: {
        schoolId: data.schoolId,
        name: data.name,
        ...(data.offDays !== undefined && { offDays: data.offDays }),
        slots: {
          create: data.slots.map((slot) => ({
            name: slot.name,
            startTime: toPgTime(slot.startTime),
            endTime: toPgTime(slot.endTime),
            sequence: slot.sequence,
            type: slot.type,
          })),
        },
      },
      select: TEMPLATE_SELECT,
    });

    return toTemplateDTO(created);
  };

  editTemplate = async (
    id: string,
    data: EditTimeTableTemplateDTO,
  ): Promise<TimeTableTemplateDTO> => {
    const updated = await prisma.$transaction(async (tx) => {
      if (data.offDays !== undefined && data.offDays.length > 0) {
        const offDayEntry = await tx.timeTableEntry.findFirst({
          where: {
            dayOfTheWeek: { in: data.offDays },
            timeSlot: { templateId: id },
          },
          select: { dayOfTheWeek: true },
        });

        if (offDayEntry) {
          throw new AppError(
            `Cannot mark ${offDayEntry.dayOfTheWeek} as an off day while classroom timetable entries exist on it`,
            409,
          );
        }
      }

      if (data.slots !== undefined) {
        const existingSlots = await tx.timeTableSlot.findMany({
          where: { templateId: id },
          select: { id: true, type: true },
        });
        const existingSlotTypeById = new Map(
          existingSlots.map((slot) => [slot.id, slot.type]),
        );

        const slotsToUpdate = data.slots.filter(
          (slot) => slot.id !== undefined,
        );
        const slotsToCreate = data.slots.filter(
          (slot) => slot.id === undefined,
        );

        for (const slot of slotsToUpdate) {
          if (!existingSlotTypeById.has(slot.id!)) {
            throw new AppError(
              "One or more slot IDs do not belong to this template",
              400,
            );
          }
        }

        const keptIds = new Set(slotsToUpdate.map((slot) => slot.id!));
        const removedSlotIds = existingSlots
          .filter((slot) => !keptIds.has(slot.id))
          .map((slot) => slot.id);

        if (removedSlotIds.length > 0) {
          const inUseEntry = await tx.timeTableEntry.findFirst({
            where: { timeSlotId: { in: removedSlotIds } },
            select: { id: true },
          });

          if (inUseEntry) {
            throw new AppError(
              "Cannot remove slots that are currently used in classroom timetables",
              409,
            );
          }

          await tx.timeTableSlot.deleteMany({
            where: { id: { in: removedSlotIds }, templateId: id },
          });
        }

        const changedFromPeriodIds = slotsToUpdate
          .filter(
            (slot) =>
              existingSlotTypeById.get(slot.id!) === "PERIOD" &&
              slot.type !== "PERIOD",
          )
          .map((slot) => slot.id!);

        if (changedFromPeriodIds.length > 0) {
          const assignedEntry = await tx.timeTableEntry.findFirst({
            where: {
              timeSlotId: { in: changedFromPeriodIds },
              teachingAssignmentId: { not: null },
            },
            select: { id: true },
          });

          if (assignedEntry) {
            throw new AppError(
              "Cannot change slot type from PERIOD while classroom entries assign subjects to it",
              409,
            );
          }
        }

        for (const slot of slotsToUpdate) {
          await tx.timeTableSlot.update({
            where: { id: slot.id! },
            data: {
              name: slot.name,
              startTime: toPgTime(slot.startTime),
              endTime: toPgTime(slot.endTime),
              sequence: slot.sequence,
              type: slot.type,
            },
          });
        }

        if (slotsToCreate.length > 0) {
          await tx.timeTableSlot.createMany({
            data: slotsToCreate.map((slot) => ({
              templateId: id,
              name: slot.name,
              startTime: toPgTime(slot.startTime),
              endTime: toPgTime(slot.endTime),
              sequence: slot.sequence,
              type: slot.type,
            })),
          });
        }
      }

      if (data.name !== undefined || data.offDays !== undefined) {
        return tx.timeTableTemplate.update({
          where: { id },
          data: {
            ...(data.name !== undefined && { name: data.name }),
            ...(data.offDays !== undefined && { offDays: data.offDays }),
          },
          select: TEMPLATE_SELECT,
        });
      }

      return tx.timeTableTemplate.findUniqueOrThrow({
        where: { id },
        select: TEMPLATE_SELECT,
      });
    });

    return toTemplateDTO(updated);
  };

  deleteTemplate = async (id: string): Promise<TimeTableTemplateDTO> => {
    const deleted = await prisma.$transaction(async (tx) => {
      await tx.timeTable.updateMany({
        where: { sourceTemplateId: id },
        data: { sourceTemplateId: null },
      });

      return tx.timeTableTemplate.delete({
        where: { id },
        select: TEMPLATE_SELECT,
      });
    });

    return toTemplateDTO(deleted);
  };

  getClassroomScope = async (
    classroomId: string,
  ): Promise<ClassroomTimetableScopeDTO | null> => {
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

  isTeacherAssignedToClassroom = async (
    teacherId: string,
    classroomId: string,
  ): Promise<boolean> => {
    const assignment = await prisma.teachingAssignment.findFirst({
      where: { teacherId, classroomId },
      select: { id: true },
    });

    return Boolean(assignment);
  };

  isStudentEnrolledInClassroom = async (
    studentId: string,
    classroomId: string,
  ): Promise<boolean> => {
    const enrollment = await prisma.studentEnrollment.findFirst({
      where: { studentId, classroomId, status: "ACTIVE" },
      select: { id: true },
    });

    return Boolean(enrollment);
  };

  getClassroomEntries = async (
    classroomId: string,
    dayOfTheWeek?: DayOfWeek,
  ): Promise<TimeTableEntryDTO[]> => {
    const entries = await prisma.timeTableEntry.findMany({
      where: {
        timetable: { classRoomId: classroomId },
        ...(dayOfTheWeek !== undefined && { dayOfTheWeek }),
      },
      select: ENTRY_SELECT,
      orderBy: [{ dayOfTheWeek: "asc" }, { timeSlot: { sequence: "asc" } }],
    });

    return entries.map(toEntryDTO);
  };

  getTeacherEntries = async (
    teacherId: string,
    schoolId: string,
    dayOfTheWeek?: DayOfWeek,
  ): Promise<TimeTableEntryDTO[]> => {
    const entries = await prisma.timeTableEntry.findMany({
      where: {
        ...(dayOfTheWeek !== undefined && { dayOfTheWeek }),
        teachingAssignment: {
          teacherId,
          schoolId,
        },
        timetable: {
          classRoom: {
            schoolId,
            isActive: true,
          },
        },
      },
      select: ENTRY_SELECT,
      orderBy: [{ dayOfTheWeek: "asc" }, { timeSlot: { sequence: "asc" } }],
    });

    return entries.map(toEntryDTO);
  };

  getTimeSlotScope = async (
    timeSlotId: string,
  ): Promise<TimeSlotScopeDTO | null> => {
    const slot = await prisma.timeTableSlot.findUnique({
      where: { id: timeSlotId },
      select: {
        id: true,
        startTime: true,
        endTime: true,
        type: true,
        template: {
          select: {
            id: true,
            schoolId: true,
            offDays: true,
          },
        },
      },
    });

    if (!slot) return null;

    return {
      ...slot,
      type: slot.type as TimeTableSlotType,
      template: {
        ...slot.template,
        offDays: slot.template.offDays as DayOfWeek[],
      },
    };
  };

  getTeachingAssignmentScope = async (
    teachingAssignmentId: string,
  ): Promise<TeachingAssignmentScopeDTO | null> => {
    return prisma.teachingAssignment.findUnique({
      where: { id: teachingAssignmentId },
      select: {
        id: true,
        schoolId: true,
        classroomId: true,
        teacherId: true,
      },
    });
  };

  findTeacherScheduleConflict = async (
    teacherId: string,
    excludeClassroomId: string,
    dayOfTheWeek: DayOfWeek,
    startTime: Date,
    endTime: Date,
  ): Promise<{ class: string; division: string } | null> => {
    const conflict = await prisma.timeTableEntry.findFirst({
      where: {
        dayOfTheWeek,
        timetable: { classRoomId: { not: excludeClassroomId } },
        teachingAssignment: { teacherId },
        timeSlot: {
          startTime: { lt: endTime },
          endTime: { gt: startTime },
        },
      },
      select: {
        timetable: {
          select: {
            classRoom: {
              select: {
                class: true,
                division: true,
              },
            },
          },
        },
      },
    });

    return conflict?.timetable.classRoom ?? null;
  };

  upsertEntry = async (
    data: CreateTimeTableEntryDTO & { sourceTemplateId: string },
  ): Promise<TimeTableEntryDTO> => {
    const entry = await prisma.$transaction(async (tx) => {
      const timetable = await tx.timeTable.upsert({
        where: { classRoomId: data.classroomId },
        update: {
          sourceTemplateId: data.sourceTemplateId,
        },
        create: {
          classRoomId: data.classroomId,
          sourceTemplateId: data.sourceTemplateId,
        },
        select: { id: true },
      });

      return tx.timeTableEntry.upsert({
        where: {
          timetableId_dayOfTheWeek_timeSlotId: {
            timetableId: timetable.id,
            dayOfTheWeek: data.dayOfTheWeek,
            timeSlotId: data.timeSlotId,
          },
        },
        update: {
          teachingAssignmentId: data.teachingAssignmentId ?? null,
        },
        create: {
          timetableId: timetable.id,
          dayOfTheWeek: data.dayOfTheWeek,
          timeSlotId: data.timeSlotId,
          teachingAssignmentId: data.teachingAssignmentId ?? null,
        },
        select: ENTRY_SELECT,
      });
    });

    return toEntryDTO(entry);
  };

  deleteEntry = async (
    classroomId: string,
    dayOfTheWeek: DayOfWeek,
    timeSlotId: string,
  ): Promise<void> => {
    await prisma.timeTableEntry.deleteMany({
      where: {
        dayOfTheWeek,
        timeSlotId,
        timetable: { classRoomId: classroomId },
      },
    });
  };
}
