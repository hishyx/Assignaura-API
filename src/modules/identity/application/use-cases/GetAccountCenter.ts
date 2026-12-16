import { AccountCenterDTO } from "../dtos/userDto.js";
import { IUserRepository } from "../interfaces/IUserRepository.js";

export default class GetAccountCenter {
  constructor(
    private readonly userRepo: Pick<IUserRepository, "getAccountCenter">,
  ) {}

  execute = async (currentUserId: string): Promise<AccountCenterDTO> => {
    return this.userRepo.getAccountCenter(currentUserId);
  };
}
