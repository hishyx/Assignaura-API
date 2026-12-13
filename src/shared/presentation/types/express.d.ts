import { TokenPayloadDTO } from "../../application/dtos/tokenDto.js";

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayloadDTO;
    }
  }
}

export {};
