import AppError from "../../../../shared/application/AppError.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { UserListItemDTO } from "../dtos/userDto.js";
import { IUserRepository } from "../interfaces/IUserRepository.js";

export default class DeleteUser {
  constructor(
    private readonly userRepo: Pick<
      IUserRepository,
      "getUserById" | "isStudentOfClassTeacher" | "getUserCountsByRole" | "editUser"
    >,
  ) {}

  execute = async (
    userId: string,
    caller?: { userId: string; role: UserRoles; schoolId: string | null },
  ): Promise<UserListItemDTO> => {
    const existing = await this.userRepo.getUserById(userId);
    if (!existing) {
      throw new AppError("User not found", 404);
    }

    if (
      caller &&
      caller.role !== UserRoles.PLATFORM_ADMIN &&
      (existing.role === UserRoles.PLATFORM_ADMIN ||
        existing.schoolId !== caller.schoolId)
    ) {
      throw new AppError("Forbidden", 403);
    }

    if (caller?.role === UserRoles.TEACHER) {
      if (existing.role !== UserRoles.STUDENT || !caller.schoolId) {
        throw new AppError("Forbidden", 403);
      }

      const isAllowed = await this.userRepo.isStudentOfClassTeacher(
        userId,
        caller.userId,
        caller.schoolId,
      );

      if (!isAllowed) {
        throw new AppError("Forbidden", 403);
      }
    }

    if (existing.role === UserRoles.PLATFORM_ADMIN && existing.isActive) {
      const counts = await this.userRepo.getUserCountsByRole();
      if (counts.byRole[UserRoles.PLATFORM_ADMIN].active <= 1) {
        throw new AppError(
          "Platform must have at least one active platform admin",
          400,
        );
      }
    }

    const updated = await this.userRepo.editUser(userId, { isActive: false });
    if (!updated) {
      throw new AppError("User not found", 404);
    }

    return updated;
  };
}
