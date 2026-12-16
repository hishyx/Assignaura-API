import AppError from "../../../../shared/application/AppError.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { DayOfWeek, TimeTableEntryDTO } from "../dtos/timetableDto.js";
import { ITimetableRepository } from "../interfaces/ITimetableRepository.js";
import { TimetableEntryRequester } from "./CreateTimeTableEntry.js";

export default class GetClassroomTimeTableEntries {
  constructor(
    private readonly timetableRepo: Pick<
      ITimetableRepository,
      | "getClassroomScope"
      | "isTeacherAssignedToClassroom"
      | "isStudentEnrolledInClassroom"
      | "getClassroomEntries"
    >,
  ) {}

  execute = async (
    classroomId: string,
    requester: TimetableEntryRequester,
    dayOfTheWeek?: DayOfWeek,
  ): Promise<TimeTableEntryDTO[]> => {
    const classroom = await this.timetableRepo.getClassroomScope(classroomId);

    if (!classroom) {
      throw new AppError("Classroom not found", 404);
    }

    if (classroom.schoolId !== requester.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    if (requester.role === UserRoles.TEACHER) {
      const isAllowed =
        classroom.classTeacherId === requester.userId ||
        (await this.timetableRepo.isTeacherAssignedToClassroom(
          requester.userId,
          classroomId,
        ));

      if (!isAllowed) {
        throw new AppError("Forbidden", 403);
      }
    } else if (requester.role === UserRoles.STUDENT) {
      const isEnrolled = await this.timetableRepo.isStudentEnrolledInClassroom(
        requester.userId,
        classroomId,
      );

      if (!isEnrolled) {
        throw new AppError("Forbidden", 403);
      }
    }

    return this.timetableRepo.getClassroomEntries(classroomId, dayOfTheWeek);
  };
}
