import { JWTPayloadDTO } from "../dtos/authDto.js";

export interface ITokenServices {
  generate(payload: JWTPayloadDTO): Promise<string>;
  verify(token: string): Promise<JWTPayloadDTO | null>;
}
