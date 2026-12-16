import {
  RefreshTokenPayloadDTO,
  TokenPayloadDTO,
} from "../dtos/tokenDto.js";

export interface ITokenServices {
  generateAccessToken(payload: TokenPayloadDTO): Promise<string>;
  verifyAccessToken(token: string): Promise<TokenPayloadDTO | null>;
  generateRefreshToken(payload: RefreshTokenPayloadDTO): Promise<string>;
  verifyRefreshToken(token: string): Promise<RefreshTokenPayloadDTO | null>;
}

