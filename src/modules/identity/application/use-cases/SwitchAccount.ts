import AppError from "../../../../shared/application/AppError.js";
import { ITokenServices } from "../../../../shared/application/interfaces/ITokenService.js";
import { AuthResultDTO } from "../dtos/authDto.js";
import { IUserRepository } from "../interfaces/IUserRepository.js";

export default class SwitchAccount {
  constructor(
    private readonly userRepo: Pick<
      IUserRepository,
      "isUserInAccountCenter" | "getAuthContextById"
    >,
    private readonly tokenServices: ITokenServices,
  ) {}

  execute = async (
    currentUserId: string,
    targetUserId: string,
  ): Promise<AuthResultDTO> => {
    if (currentUserId === targetUserId) {
      throw new AppError("You are already signed in to this account", 400);
    }

    const isLinked = await this.userRepo.isUserInAccountCenter(
      currentUserId,
      targetUserId,
    );

    if (!isLinked) {
      throw new AppError("Target account is not in your account center", 403);
    }

    const targetAuth = await this.userRepo.getAuthContextById(targetUserId);

    if (!targetAuth) {
      throw new AppError("User not found", 404);
    }

    if (!targetAuth.isActive || targetAuth.school?.isActive === false) {
      throw new AppError(
        "User or school is inactive please contact your school or administrator",
        401,
      );
    }

    const tokenPayload = {
      id: targetAuth.id,
      name: targetAuth.name,
      role: targetAuth.role,
      schoolId: targetAuth.school?.id ?? null,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.tokenServices.generateAccessToken(tokenPayload),
      this.tokenServices.generateRefreshToken({ id: tokenPayload.id }),
    ]);

    return {
      accessToken,
      refreshToken,
      user: tokenPayload,
    };
  };
}
