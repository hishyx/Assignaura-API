import { NextFunction, Request, Response } from "express";
import type { ExtendedError, Socket } from "socket.io";
import AppError from "../../application/AppError.js";
import { AuthContextDTO } from "../../application/dtos/tokenDto.js";
import { ITokenServices } from "../../application/interfaces/ITokenService.js";
import UserRoles from "../../domain/enums/UserRoles.js";
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  setAuthCookies,
} from "../utils/authCookies.js";

const parseCookieHeader = (header?: string): Record<string, string> => {
  const cookies: Record<string, string> = {};
  if (!header) return cookies;

  for (const part of header.split(";")) {
    const separatorIndex = part.indexOf("=");
    if (separatorIndex === -1) continue;

    const name = part.slice(0, separatorIndex).trim();
    const rawValue = part.slice(separatorIndex + 1).trim();
    if (!name) continue;

    try {
      cookies[name] = decodeURIComponent(rawValue);
    } catch {
      cookies[name] = rawValue;
    }
  }

  return cookies;
};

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
      const [newAccessToken, newRefreshToken] = await Promise.all([
        this.tokenService.generateAccessToken(reqUser),
        this.tokenService.generateRefreshToken({ id: reqUser.id }),
      ]);
      setAuthCookies(res, newAccessToken, newRefreshToken);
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

  socketAuth = async (
    socket: Socket,
    next: (err?: ExtendedError) => void,
  ): Promise<void> => {
    try {
      const cookies = parseCookieHeader(socket.handshake.headers.cookie);
      const accessToken = cookies[ACCESS_TOKEN_COOKIE];

      const accessUser = accessToken
        ? await this.tokenService.verifyAccessToken(accessToken)
        : null;

      if (!accessUser) {
        return next(new AppError("Authentication required", 401));
      }

      const userAuthContext = await this.userRepo.getAuthContextById(
        accessUser.id,
      );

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

      socket.data.user = {
        id: userAuthContext.id,
        name: userAuthContext.name,
        role: userAuthContext.role,
        schoolId: userAuthContext.school?.id ?? null,
      };

      next();
    } catch (error) {
      next(
        error instanceof Error ? error : new AppError("Authentication failed", 401),
      );
    }
  };
}
