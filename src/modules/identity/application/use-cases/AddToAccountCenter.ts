import AppError from "../../../../shared/application/AppError.js";
import { IPasswordHasher } from "../../../../shared/application/interfaces/IPasswordHasher.js";
import { LoginDTO } from "../dtos/authDto.js";
import { AccountCenterDTO } from "../dtos/userDto.js";
import { IUserRepository } from "../interfaces/IUserRepository.js";
import { verifyLoginCredentials } from "../utils/verifyLoginCredentials.js";

export default class AddToAccountCenter {
  constructor(
    private readonly userRepo: Pick<
      IUserRepository,
      | "getUserByEmail"
      | "getStudentByAdmissionNumberAndSchoolCode"
      | "addAccountToCenter"
    >,
    private readonly passwordHasher: IPasswordHasher,
  ) {}

  execute = async (
    currentUserId: string,
    credentials: LoginDTO,
    isPrivate?: boolean,
  ): Promise<AccountCenterDTO> => {
    const targetUser = await verifyLoginCredentials(
      this.userRepo,
      this.passwordHasher,
      credentials,
    );

    if (targetUser.id === currentUserId) {
      throw new AppError(
        "You cannot link your currently active account to itself",
        400,
      );
    }

    return this.userRepo.addAccountToCenter(
      currentUserId,
      targetUser.id,
      isPrivate,
    );
  };
}
