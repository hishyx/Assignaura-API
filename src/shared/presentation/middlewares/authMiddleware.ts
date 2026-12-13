import { NextFunction, Request, Response } from "express";
import AppError from "../../application/AppError.js";
import { AuthContextDTO } from "../../application/dtos/tokenDto.js";
import { ITokenServices } from "../../application/interfaces/ITokenService.js";
import UserRoles from "../../domain/enums/UserRoles.js";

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
    const token = req.cookies?.accessToken;

    if (typeof token !== "string" || !token) {
      return next(new AppError("Authentication token required", 401));
    }

    const user = await this.tokenService.verify(token);

    if (!user) {
      return next(new AppError("Invalid token", 401));
    }

    const userAuthContext = await this.userRepo.getAuthContextById(user.id);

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

    req.user = {
      id: userAuthContext.id,
      name: userAuthContext.name,
      role: userAuthContext.role,
      schoolId: userAuthContext.school?.id ?? null,
    };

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
