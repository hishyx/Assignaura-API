import type { RateLimitInfo } from "express-rate-limit";
import { TokenPayloadDTO } from "../../application/dtos/tokenDto.js";

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayloadDTO;
      rateLimit?: RateLimitInfo;
    }
  }
}

export {};
