import { TokenPayloadDTO } from "../dtos/tokenDto.js";

export interface ITokenServices {
  generate(payload: TokenPayloadDTO): Promise<string>;
  verify(token: string): Promise<TokenPayloadDTO | null>;
}

