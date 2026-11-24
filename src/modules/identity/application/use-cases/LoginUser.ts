import AppError from "../../../../shared/application/AppError.js";
import { User } from "../../domain/entities/User.js";
import UserRoles from "../../domain/enums/UserRoles.js";
import { LoginDTO, AuthResultDTO } from "../dtos/authDto.js";
import { IPasswordHasher } from "../interfaces/IPasswordHasher.js";
import { ITokenServices } from "../interfaces/ITokenService.js";
import { IUserRepository } from "../interfaces/IUserRepository.js";

export default class LoginUser {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly passwordHasher: IPasswordHasher,
    private readonly tokenServices: ITokenServices,
  ) {}

  execute = async (data: LoginDTO): Promise<AuthResultDTO> => {
    let user: User | null = null;

    if (data.role === UserRoles.STUDENT) {
      if (!data.admissionNumber || !data.schoolCode) {
        throw new AppError("Invalid credentials", 401);
      }

      user = await this.userRepo.getStudentByAdmissionNumberAndSchoolCode(
        data.admissionNumber,
        data.schoolCode,
      );
    } else {
      if (!data.email) {
        throw new AppError("Invalid credentials", 401);
      }

      user = await this.userRepo.getUserByEmail(data.email, data.role);
    }

    if (!user || !user.active) {
      throw new AppError("Invalid credentials", 401);
    }

    const isMatch = await this.passwordHasher.verify(
      data.password,
      user.getPasswordHash,
    );

    if (!isMatch) {
      throw new AppError("Invalid credentials", 401);
    }

    const tokenPayload = user.getSafeUser;
    const token = await this.tokenServices.generate(tokenPayload);

    return {
      token,
      user: tokenPayload,
    };
  };
}
