import jwt from "jsonwebtoken";
import { TokenPayloadDTO } from "../../../../shared/application/dtos/tokenDto.js";
import { ITokenServices } from "../../../../shared/application/interfaces/ITokenService.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import env from "../../../../shared/infrastructure/envConfig.js";

const VALID_ROLES = new Set<string>(Object.values(UserRoles));

export default class JWTTokenServices implements ITokenServices {
  async generate(payload: TokenPayloadDTO): Promise<string> {
    return jwt.sign(payload, env.JWT_SECRET, { expiresIn: "1h" });
  }

  async verify(token: string): Promise<TokenPayloadDTO | null> {
    try {
      const decoded = jwt.verify(token, env.JWT_SECRET);

      if (typeof decoded !== "object" || decoded === null) {
        return null;
      }

      const payload = decoded as Partial<TokenPayloadDTO>;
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
        schoolId:
          typeof payload.schoolId === "string" ? payload.schoolId : null,
      };
    } catch {
      return null;
    }
  }
}
