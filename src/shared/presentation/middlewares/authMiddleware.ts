import { NextFunction, Request, Response } from "express";
import AppError from "../../application/AppError.js";
import { AuthContextDTO } from "../../application/dtos/tokenDto.js";
import { ITokenServices } from "../../application/interfaces/ITokenService.js";
import UserRoles from "../../domain/enums/UserRoles.js";
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  setAccessTokenCookie,
} from "../utils/authCookies.js";

export class AuthMiddlewares {
  constructor(
    private tokenService: ITokenServices,
    private userRepo: {
      getAuthContextById(id: string): Promise<AuthContextDTO | null>;
    },
  ) {}

  isAuthenticated = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    const accessToken = req.cookies?.[ACCESS_TOKEN_COOKIE];
    const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE];

    const accessUser =
      typeof accessToken === "string" && accessToken
        ? await this.tokenService.verifyAccessToken(accessToken)
        : null;

    let userId = accessUser?.id;
    let needsAccessRefresh = false;

    if (!userId) {
      const refreshPayload =
        typeof refreshToken === "string" && refreshToken
          ? await this.tokenService.verifyRefreshToken(refreshToken)
          : null;

      if (!refreshPayload) {
        return next(new AppError("Authentication required", 401));
      }

      userId = refreshPayload.id;
      needsAccessRefresh = true;
    }

    const userAuthContext = await this.userRepo.getAuthContextById(userId);

    if (
      !userAuthContext ||
      !userAuthContext.isActive ||
      userAuthContext.school?.isActive === false
    ) {
      return next(
        new AppError(
          "User or school is inactive please contact your school or administrator",
          401,
        ),
      );
    }

    const reqUser = {
      id: userAuthContext.id,
      name: userAuthContext.name,
      role: userAuthContext.role,
      schoolId: userAuthContext.school?.id ?? null,
    };

    if (needsAccessRefresh) {
      const newAccessToken =
        await this.tokenService.generateAccessToken(reqUser);
      setAccessTokenCookie(res, newAccessToken);
    }

    req.user = reqUser;

    next();
  };

  isAuthorizedFactory = (...roles: UserRoles[]) => {
    return async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<void> => {
      if (!req.user) return next(new AppError("Not Authenticated", 401));

      if (!roles.includes(req.user.role)) {
        return next(new AppError("Forbidden", 403));
      }

      next();
    };
  };
}
