import AppError from "../../../../shared/application/AppError.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import {
  CreateTimeTableEntryDTO,
  TimeTableEntryDTO,
} from "../dtos/timetableDto.js";
import { ITimetableRepository } from "../interfaces/ITimetableRepository.js";

export interface TimetableEntryRequester {
  userId: string;
  role: UserRoles;
  schoolId: string;
}

export default class CreateTimeTableEntry {
  constructor(
    private readonly timetableRepo: Pick<
      ITimetableRepository,
      | "getClassroomScope"
      | "getTimeSlotScope"
      | "getTeachingAssignmentScope"
      | "findTeacherScheduleConflict"
      | "upsertEntry"
      | "deleteEntry"
    >,
  ) {}

  execute = async (
    data: CreateTimeTableEntryDTO,
    requester: TimetableEntryRequester,
  ): Promise<TimeTableEntryDTO | null> => {
    const classroom = await this.timetableRepo.getClassroomScope(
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
        "Cannot manage timetable entries for an inactive classroom",
        400,
      );
    }

    if (
      requester.role === UserRoles.TEACHER &&
      classroom.classTeacherId !== requester.userId
    ) {
      throw new AppError(
        "Only the school admin or class teacher can manage this classroom's timetable",
        403,
      );
    }

    const timeSlot = await this.timetableRepo.getTimeSlotScope(data.timeSlotId);

    if (!timeSlot) {
      throw new AppError("Timetable slot not found", 404);
    }

    if (timeSlot.template.schoolId !== requester.schoolId) {
      throw new AppError("Timetable slot does not belong to your school", 403);
    }

    if (timeSlot.template.offDays.includes(data.dayOfTheWeek)) {
      throw new AppError(
        `Cannot schedule entries on off day: ${data.dayOfTheWeek}`,
        400,
      );
    }

    if (timeSlot.type !== "PERIOD") {
      if (data.teachingAssignmentId) {
        throw new AppError(
          `teachingAssignmentId cannot be assigned to ${timeSlot.type} slots`,
          400,
        );
      }

      return this.timetableRepo.upsertEntry({
        classroomId: data.classroomId,
        dayOfTheWeek: data.dayOfTheWeek,
        timeSlotId: data.timeSlotId,
        teachingAssignmentId: null,
        sourceTemplateId: timeSlot.template.id,
      });
    }

    if (!data.teachingAssignmentId) {
      await this.timetableRepo.deleteEntry(
        data.classroomId,
        data.dayOfTheWeek,
        data.timeSlotId,
      );
      return null;
    }

    const teachingAssignment =
      await this.timetableRepo.getTeachingAssignmentScope(
        data.teachingAssignmentId,
      );

    if (!teachingAssignment) {
      throw new AppError("Teaching assignment not found", 404);
    }

    if (
      teachingAssignment.schoolId !== requester.schoolId ||
      teachingAssignment.classroomId !== data.classroomId
    ) {
      throw new AppError(
        "Teaching assignment does not belong to this classroom",
        400,
      );
    }

    const conflict = await this.timetableRepo.findTeacherScheduleConflict(
      teachingAssignment.teacherId,
      data.classroomId,
      data.dayOfTheWeek,
      timeSlot.startTime,
      timeSlot.endTime,
    );

    if (conflict) {
      throw new AppError(
        `Teacher is already scheduled in ${conflict.class}-${conflict.division} during this time slot`,
        409,
      );
    }

    return this.timetableRepo.upsertEntry({
      classroomId: data.classroomId,
      dayOfTheWeek: data.dayOfTheWeek,
      timeSlotId: data.timeSlotId,
      teachingAssignmentId: data.teachingAssignmentId,
      sourceTemplateId: timeSlot.template.id,
    });
  };
}
