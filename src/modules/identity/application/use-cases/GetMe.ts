import AppError from "../../../../shared/application/AppError.js";
import { BaseUserResultDTO } from "../dtos/userDto.js";
import { IUserRepository } from "../interfaces/IUserRepository.js";

export default class GetMe {
  constructor(private readonly userRepo: IUserRepository) {}

  execute = async (userId: string): Promise<BaseUserResultDTO> => {
    const user = await this.userRepo.getBaseUserById(userId);

    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (!user.isActive) {
      throw new AppError("User account is inactive", 403);
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      admissionNumber: user.admissionNumber,
      role: user.role,
      schoolId: user.schoolId,
      profilePicUrl: user.profilePicUrl,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      school: user.school,
    };
  };
}
