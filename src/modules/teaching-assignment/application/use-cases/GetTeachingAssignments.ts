import AppError from "../../../../shared/application/AppError.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import {
  GetTeachingAssignmentsDTO,
  TeachingAssignmentItemDTO,
} from "../dtos/teachingAssignmentDto.js";
import { ITeachingAssignmentRepository } from "../interfaces/ITeachingAssignmentRepository.js";

export interface GetTeachingAssignmentsRequester {
  userId: string;
  role: UserRoles;
  schoolId: string;
}

export default class GetTeachingAssignments {
  constructor(
    private readonly teachingAssignmentRepo: Pick<
      ITeachingAssignmentRepository,
      | "getTeachingAssignments"
      | "getClassroomAuthInfo"
      | "getStudentActiveClassroomIds"
    >,
  ) {}

  execute = async (
    filter: GetTeachingAssignmentsDTO,
    requester: GetTeachingAssignmentsRequester,
  ): Promise<TeachingAssignmentItemDTO[]> => {
    let teacherId = filter.teacherId;
    let classroomIds: string[] | undefined;

    if (requester.role === UserRoles.TEACHER) {
      let isClassTeacher = false;

      if (filter.classroomId) {
        const classroom =
          await this.teachingAssignmentRepo.getClassroomAuthInfo(
            filter.classroomId,
          );
        isClassTeacher =
          classroom !== null &&
          classroom.schoolId === requester.schoolId &&
          classroom.classTeacherId === requester.userId;
      }

      if (!isClassTeacher) {
        teacherId = requester.userId;
      }
    } else if (requester.role === UserRoles.STUDENT) {
      const activeClassroomIds =
        await this.teachingAssignmentRepo.getStudentActiveClassroomIds(
          requester.userId,
          requester.schoolId,
        );

      if (filter.classroomId) {
        if (!activeClassroomIds.includes(filter.classroomId)) {
          throw new AppError("Forbidden", 403);
        }
      } else {
        if (activeClassroomIds.length === 0) {
          return [];
        }
        classroomIds = activeClassroomIds;
      }
    }

    return this.teachingAssignmentRepo.getTeachingAssignments({
      ...filter,
      schoolId: requester.schoolId,
      teacherId,
      classroomIds,
    });
  };
}
