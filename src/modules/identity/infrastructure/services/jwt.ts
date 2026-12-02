import env from "../../../../shared/infrastructure/envConfig.js";
import { TokenPayloadDTO } from "../../application/dtos/tokenDto.js";
import { ITokenServices } from "../../application/interfaces/ITokenService.js";
import jwt from "jsonwebtoken";

export default class JWTTokenServices implements ITokenServices {
  async generate(payload: TokenPayloadDTO): Promise<string> {
    return jwt.sign(payload, env.JWT_SECRET, { expiresIn: "1h" });
  }

  async verify(token: string): Promise<TokenPayloadDTO | null> {
    try {
      const decoded = jwt.verify(token, env.JWT_SECRET);

      if (typeof decoded === "string" || !decoded) {
        return null;
      }

      return decoded as TokenPayloadDTO;
    } catch {
      return null;
    }
  }
}
