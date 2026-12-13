import AppError from "../../../../shared/application/AppError.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import {
  GetUsersDTO,
  UserFilterDTO,
  UserListItemDTO,
} from "../dtos/userDto.js";
import { IUserRepository } from "../interfaces/IUserRepository.js";

export interface GetUsersRequester {
  userId: string;
  role: UserRoles;
  schoolId: string | null;
}

export default class GetUsers {
  constructor(
    private readonly userRepo: Pick<
      IUserRepository,
      "getUsers" | "getClassroomAuthInfo"
    >,
  ) {}

  execute = async (
    requestData: GetUsersDTO,
    requester?: GetUsersRequester,
  ): Promise<UserListItemDTO[]> => {
    if (requester?.role === UserRoles.TEACHER) {
      if (!requestData.classroomId) {
        throw new AppError("Classroom ID is required for teachers", 400);
      }

      const classroom = await this.userRepo.getClassroomAuthInfo(
        requestData.classroomId,
      );

      if (!classroom) {
        throw new AppError("Classroom not found", 404);
      }

      if (
        !requester.schoolId ||
        classroom.schoolId !== requester.schoolId ||
        classroom.classTeacherId !== requester.userId
      ) {
        throw new AppError("Forbidden", 403);
      }
    }

    const where: UserFilterDTO = {
      ...(requestData.schoolId && {
        schoolId: requestData.schoolId,
      }),
      ...(requestData.role !== "ALL" && { role: requestData.role }),
      ...(requestData.classroomId && { classroomId: requestData.classroomId }),
    };

    return this.userRepo.getUsers(where);
  };
}
