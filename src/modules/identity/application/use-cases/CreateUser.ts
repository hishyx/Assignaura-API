import AppError from "../../../../shared/application/AppError.js";
import IImageUploadService from "../../../../shared/application/interfaces/IImageUploadService.js";
import { IPasswordHasher } from "../../../../shared/application/interfaces/IPasswordHasher.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { CreateUserDTO, UserListItemDTO } from "../dtos/userDto.js";
import { IUserRepository } from "../interfaces/IUserRepository.js";

export default class CreateUser {
  constructor(
    private readonly userRepo: Pick<
      IUserRepository,
      "emailExists" | "admissionNumberExists" | "createUser"
    >,
    private readonly passwordHasher: IPasswordHasher,
    private readonly imageUploader: IImageUploadService,
  ) {}

  execute = async (data: CreateUserDTO): Promise<UserListItemDTO> => {
    if (data.role === UserRoles.PLATFORM_ADMIN) {
      if (!data.email) {
        throw new AppError("Email is required for platform admin", 400);
      }
      if (data.schoolId) {
        throw new AppError("Platform admin cannot belong to a school", 400);
      }
    } else if (!data.schoolId) {
      throw new AppError("School ID is required", 400);
    }

    if (data.role === UserRoles.STUDENT && !data.admissionNumber) {
      throw new AppError("Admission number is required for student", 400);
    }

    if (
      (data.role === UserRoles.TEACHER ||
        data.role === UserRoles.SCHOOL_ADMIN) &&
      !data.email
    ) {
      throw new AppError("Email is required", 400);
    }

    if (data.email && (await this.userRepo.emailExists(data.email))) {
      throw new AppError("Email already in use", 409);
    }

    if (
      data.schoolId &&
      data.admissionNumber &&
      (await this.userRepo.admissionNumberExists(
        data.schoolId,
        data.admissionNumber,
      ))
    ) {
      throw new AppError(
        "Admission number already in use for this school",
        409,
      );
    }

    const passwordHash = await this.passwordHasher.hash(data.password);

    const uploaded = data.profilePic
      ? await this.imageUploader.uploadImage(
          data.profilePic,
          "assignaura/users/profile-pics",
        )
      : null;

    try {
      return await this.userRepo.createUser({
        name: data.name,
        email: data.email ?? null,
        phone: data.phone ?? null,
        admissionNumber: data.admissionNumber ?? null,
        passwordHash,
        role: data.role,
        schoolId: data.schoolId ?? null,
        classroomId:
          data.role === UserRoles.STUDENT ? (data.classroomId ?? null) : null,
        profilePicUrl: uploaded?.url ?? null,
        profilePicPublicId: uploaded?.publicId ?? null,
      });
    } catch (error) {
      if (uploaded?.publicId && this.imageUploader.deleteImage) {
        await this.imageUploader.deleteImage(uploaded.publicId).catch(() => {});
      }
      throw error;
    }
  };
}
