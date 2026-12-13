import AppError from "../../../../shared/application/AppError.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { ClassroomDetailDTO } from "../dtos/classroomDto.js";
import { IClassroomRepository } from "../interfaces/IClassroomRepository.js";

export interface GetClassroomByIdRequester {
  userId: string;
  role: UserRoles;
  schoolId: string;
}

export default class GetClassroomById {
  constructor(
    private readonly classroomRepo: Pick<
      IClassroomRepository,
      "getClassroomById"
    >,
  ) {}

  execute = async (
    classroomId: string,
    requester: GetClassroomByIdRequester,
  ): Promise<ClassroomDetailDTO> => {
    const classroom = await this.classroomRepo.getClassroomById(classroomId);

    if (!classroom) {
      throw new AppError("Classroom not found", 404);
    }

    if (classroom.schoolId !== requester.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    if (
      requester.role === UserRoles.TEACHER &&
      classroom.classTeacherId !== requester.userId
    ) {
      throw new AppError("Forbidden", 403);
    }

    return classroom;
  };
}
