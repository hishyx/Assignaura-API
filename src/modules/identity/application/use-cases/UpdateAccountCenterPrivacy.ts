import { IUserRepository } from "../interfaces/IUserRepository.js";

export default class UpdateAccountCenterPrivacy {
  constructor(
    private readonly userRepo: Pick<
      IUserRepository,
      "updateAccountCenterPrivacy"
    >,
  ) {}

  execute = async (
    currentUserId: string,
    isPrivate: boolean,
  ): Promise<void> => {
    await this.userRepo.updateAccountCenterPrivacy(currentUserId, isPrivate);
  };
}
