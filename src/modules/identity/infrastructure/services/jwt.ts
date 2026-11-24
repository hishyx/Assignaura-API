import env from "../../../../shared/infrastructure/database/envConfig.js";
import { JWTPayloadDTO } from "../../application/dtos/authDto.js";
import { ITokenServices } from "../../application/interfaces/ITokenService.js";
import jwt from "jsonwebtoken";

export default class JWTTokenServices implements ITokenServices {
  async generate(payload: JWTPayloadDTO): Promise<string> {
    return jwt.sign(payload, env.JWT_SECRET, { expiresIn: "1h" });
  }

  async verify(token: string): Promise<JWTPayloadDTO | null> {
    return null;
  }
}
