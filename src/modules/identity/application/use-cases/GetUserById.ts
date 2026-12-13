import AppError from "../../../../shared/application/AppError.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { UserListItemDTO } from "../dtos/userDto.js";
import { IUserRepository } from "../interfaces/IUserRepository.js";

export interface GetUserByIdRequester {
  userId: string;
  role: UserRoles;
  schoolId: string | null;
}

export default class GetUserById {
  constructor(
    private readonly userRepo: Pick<
      IUserRepository,
      "getUserById" | "isStudentOfClassTeacher"
    >,
  ) {}

  execute = async (
    targetUserId: string,
    requester: GetUserByIdRequester,
  ): Promise<UserListItemDTO> => {
    const user = await this.userRepo.getUserById(targetUserId);

    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (requester.role !== UserRoles.PLATFORM_ADMIN) {
      if (
        !requester.schoolId ||
        user.schoolId !== requester.schoolId ||
        user.role === UserRoles.PLATFORM_ADMIN
      ) {
        throw new AppError("Forbidden", 403);
      }

      if (requester.role === UserRoles.TEACHER) {
        if (user.role !== UserRoles.STUDENT) {
          throw new AppError("Forbidden", 403);
        }

        const isAllowed = await this.userRepo.isStudentOfClassTeacher(
          targetUserId,
          requester.userId,
          requester.schoolId,
        );

        if (!isAllowed) {
          throw new AppError("Forbidden", 403);
        }
      }
    }

    return user;
  };
}
