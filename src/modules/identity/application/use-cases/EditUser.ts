import AppError from "../../../../shared/application/AppError.js";
import IImageUploadService from "../../../../shared/application/interfaces/IImageUploadService.js";
import { IPasswordHasher } from "../../../../shared/application/interfaces/IPasswordHasher.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import {
  EditUserDTO,
  EditUserRepoDTO,
  UserListItemDTO,
} from "../dtos/userDto.js";
import { IUserRepository } from "../interfaces/IUserRepository.js";

export default class EditUser {
  constructor(
    private readonly userRepo: Pick<
      IUserRepository,
      | "getUserById"
      | "getUserProfilePicPublicId"
      | "isStudentOfClassTeacher"
      | "emailExists"
      | "admissionNumberExists"
      | "getUserCountsByRole"
      | "editUser"
    >,
    private readonly passwordHasher: IPasswordHasher,
    private readonly imageUploader: IImageUploadService,
  ) {}

  execute = async (
    userId: string,
    data: EditUserDTO,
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

    if (
      data.email !== undefined &&
      data.email !== null &&
      data.email !== existing.email
    ) {
      const taken = await this.userRepo.emailExists(data.email);
      if (taken) {
        throw new AppError("Email already in use", 409);
      }
    }

    if (
      data.admissionNumber !== undefined &&
      data.admissionNumber !== null &&
      existing.schoolId &&
      data.admissionNumber !== existing.admissionNumber
    ) {
      const taken = await this.userRepo.admissionNumberExists(
        existing.schoolId,
        data.admissionNumber,
      );
      if (taken) {
        throw new AppError(
          "Admission number already in use for this school",
          409,
        );
      }
    }

    if (
      data.isActive === false &&
      existing.role === UserRoles.PLATFORM_ADMIN &&
      existing.isActive
    ) {
      const counts = await this.userRepo.getUserCountsByRole();
      if (counts.byRole[UserRoles.PLATFORM_ADMIN].active <= 1) {
        throw new AppError(
          "Platform must have at least one active platform admin",
          400,
        );
      }
    }

    const uploaded = data.profilePic
      ? await this.imageUploader.uploadImage(
          data.profilePic,
          "assignaura/users/profile-pics",
        )
      : null;

    const oldPublicId =
      data.profilePic || data.removeProfilePic
        ? await this.userRepo.getUserProfilePicPublicId(userId)
        : null;

    const repoData: EditUserRepoDTO = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      admissionNumber: data.admissionNumber,
      isActive: data.isActive,
      ...(existing.role === UserRoles.STUDENT &&
        data.classroomId !== undefined && {
          classroomId: data.classroomId,
        }),
      ...(data.password && {
        passwordHash: await this.passwordHasher.hash(data.password),
      }),
      ...(uploaded
        ? {
            profilePicUrl: uploaded.url,
            profilePicPublicId: uploaded.publicId,
          }
        : data.removeProfilePic
          ? { profilePicUrl: null, profilePicPublicId: null }
          : {}),
    };

    try {
      const updated = await this.userRepo.editUser(userId, repoData);
      if (!updated) {
        throw new AppError("User not found", 404);
      }

      if (oldPublicId && this.imageUploader.deleteImage) {
        await this.imageUploader.deleteImage(oldPublicId).catch(() => {});
      }

      return updated;
    } catch (error) {
      if (uploaded?.publicId && this.imageUploader.deleteImage) {
        await this.imageUploader.deleteImage(uploaded.publicId).catch(() => {});
      }
      throw error;
    }
  };
}
