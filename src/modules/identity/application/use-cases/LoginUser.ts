import { IPasswordHasher } from "../../../../shared/application/interfaces/IPasswordHasher.js";
import { ITokenServices } from "../../../../shared/application/interfaces/ITokenService.js";
import { AuthResultDTO, LoginDTO } from "../dtos/authDto.js";
import { IUserRepository } from "../interfaces/IUserRepository.js";
import { verifyLoginCredentials } from "../utils/verifyLoginCredentials.js";

export default class LoginUser {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly passwordHasher: IPasswordHasher,
    private readonly tokenServices: ITokenServices,
  ) {}

  execute = async (data: LoginDTO): Promise<AuthResultDTO> => {
    const tokenPayload = await verifyLoginCredentials(
      this.userRepo,
      this.passwordHasher,
      data,
    );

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
