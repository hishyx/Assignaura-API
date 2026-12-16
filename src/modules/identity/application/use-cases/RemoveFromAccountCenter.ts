import AppError from "../../../../shared/application/AppError.js";
import { AccountCenterDTO } from "../dtos/userDto.js";
import { IUserRepository } from "../interfaces/IUserRepository.js";

export default class RemoveFromAccountCenter {
  constructor(
    private readonly userRepo: Pick<
      IUserRepository,
      "removeAccountFromCenter"
    >,
  ) {}

  execute = async (
    currentUserId: string,
    targetUserId: string,
  ): Promise<AccountCenterDTO> => {
    if (currentUserId === targetUserId) {
      throw new AppError(
        "You cannot remove your currently active account",
        400,
      );
    }

    return this.userRepo.removeAccountFromCenter(currentUserId, targetUserId);
  };
}
