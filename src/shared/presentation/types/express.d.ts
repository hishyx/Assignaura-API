import { TokenPayloadDTO } from "../../../modules/identity/application/dtos/tokenDto.js";

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayloadDTO;
    }
  }
}

export {};
