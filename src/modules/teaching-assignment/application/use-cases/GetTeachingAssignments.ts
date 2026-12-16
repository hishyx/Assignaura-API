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
      "getTeachingAssignments" | "getClassroomAuthInfo"
    >,
  ) {}

  execute = async (
    filter: GetTeachingAssignmentsDTO,
    requester: GetTeachingAssignmentsRequester,
  ): Promise<TeachingAssignmentItemDTO[]> => {
    let teacherId = filter.teacherId;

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
    }

    return this.teachingAssignmentRepo.getTeachingAssignments({
      ...filter,
      schoolId: requester.schoolId,
      teacherId,
    });
  };
}
