import jwt from "jsonwebtoken";
import {
  RefreshTokenPayloadDTO,
  TokenPayloadDTO,
} from "../../../../shared/application/dtos/tokenDto.js";
import { ITokenServices } from "../../../../shared/application/interfaces/ITokenService.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import env from "../../../../shared/infrastructure/envConfig.js";

const VALID_ROLES = new Set<string>(Object.values(UserRoles));
const ACCESS_TOKEN_EXPIRY = "1h";
const REFRESH_TOKEN_EXPIRY = "7d";

type SignedTokenPayload = jwt.JwtPayload &
  Partial<TokenPayloadDTO> & {
    tokenType?: "access" | "refresh";
  };

export default class JWTTokenServices implements ITokenServices {
  private getRefreshSecret = (): string =>
    env.JWT_REFRESH_SECRET ?? env.JWT_SECRET;

  private verifyRawToken = (
    token: string,
    secret: string,
  ): SignedTokenPayload | null => {
    try {
      const decoded = jwt.verify(token, secret);

      if (typeof decoded !== "object" || decoded === null) {
        return null;
      }

      return decoded as SignedTokenPayload;
    } catch {
      return null;
    }
  };

  async generateAccessToken(payload: TokenPayloadDTO): Promise<string> {
    return jwt.sign({ ...payload, tokenType: "access" }, env.JWT_SECRET, {
      expiresIn: ACCESS_TOKEN_EXPIRY,
    });
  }

  async verifyAccessToken(token: string): Promise<TokenPayloadDTO | null> {
    const payload = this.verifyRawToken(token, env.JWT_SECRET);

    if (!payload || payload.tokenType === "refresh") {
      return null;
    }

    if (
      typeof payload.id !== "string" ||
      typeof payload.name !== "string" ||
      typeof payload.role !== "string" ||
      !VALID_ROLES.has(payload.role)
    ) {
      return null;
    }

    return {
      id: payload.id,
      name: payload.name,
      role: payload.role as UserRoles,
      schoolId: typeof payload.schoolId === "string" ? payload.schoolId : null,
    };
  }

  async generateRefreshToken(
    payload: RefreshTokenPayloadDTO,
  ): Promise<string> {
    return jwt.sign(
      { id: payload.id, tokenType: "refresh" },
      this.getRefreshSecret(),
      { expiresIn: REFRESH_TOKEN_EXPIRY },
    );
  }

  async verifyRefreshToken(
    token: string,
  ): Promise<RefreshTokenPayloadDTO | null> {
    const payload = this.verifyRawToken(token, this.getRefreshSecret());

    if (!payload || payload.tokenType !== "refresh") {
      return null;
    }

    if (typeof payload.id !== "string" || !payload.id) {
      return null;
    }

    return { id: payload.id };
  }
}
