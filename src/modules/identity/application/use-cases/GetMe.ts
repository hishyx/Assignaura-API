import AppError from "../../../../shared/application/AppError.js";
import { BaseUserResultDTO, GetMeDTO } from "../dtos/userDto.js";
import { IUserRepository } from "../interfaces/IUserRepository.js";

export default class GetMe {
  constructor(private readonly userRepo: IUserRepository) {}

  execute = async (data: GetMeDTO): Promise<BaseUserResultDTO> => {
    const user = await this.userRepo.getBaseUserById(data.userId);

    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (!user.isActive) {
      throw new AppError("User account is inactive", 403);
    }

    return {
      name: user.name,
      email: user.email,
      school: user.school,
    };
  };
}
