import AppError from "../../../../shared/application/AppError.js";
import { IPasswordHasher } from "../../../../shared/application/interfaces/IPasswordHasher.js";
import { ITokenServices } from "../../../../shared/application/interfaces/ITokenService.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import {
  AuthResultDTO,
  LoginDTO,
  LoginUserResultRecordDTO,
} from "../dtos/authDto.js";
import { IUserRepository } from "../interfaces/IUserRepository.js";

export default class LoginUser {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly passwordHasher: IPasswordHasher,
    private readonly tokenServices: ITokenServices,
  ) {}

  execute = async (data: LoginDTO): Promise<AuthResultDTO> => {
    let userData: LoginUserResultRecordDTO | null = null;

    if (data.role === UserRoles.STUDENT || (!data.role && data.admissionNumber)) {
      if (!data.admissionNumber || !data.schoolCode) {
        throw new AppError("Invalid credentials", 401);
      }

      userData = await this.userRepo.getStudentByAdmissionNumberAndSchoolCode(
        data.admissionNumber,
        data.schoolCode,
      );
    } else {
      if (!data.email) {
        throw new AppError("Invalid credentials", 401);
      }

      userData = await this.userRepo.getUserByEmail(data.email);

            console.log("User data is ",userData);
     if(userData && userData.user.getRole ===UserRoles.STUDENT)throw new AppError("Login with schoolCode",401);

    }
      
   
 if (!userData || (data.role && userData.user.getRole !== data.role)) {
      throw new AppError("Invalid credentials", 401);
    }

    if (!userData.user.active || userData.schoolIsActive === false) {
      throw new AppError(
        "User or school is inactive please contact your school or administrator",
        401,
      );
    }

    const isMatch = await this.passwordHasher.verify(
      data.password,
      userData.user.getPasswordHash,
    );

    if (!isMatch) {
      throw new AppError("Invalid credentials", 401);
    }

    const tokenPayload = userData.user.getSafeUser;
    const token = await this.tokenServices.generate(tokenPayload);

    return {
      token,
      user: tokenPayload,
    };
  };
}
