import { NextFunction, Request, Response } from "express";
import AppError from "../../application/AppError.js";
import { ITokenServices } from "../../../modules/identity/application/interfaces/ITokenService.js";
import IAuthMiddleware from "../interfaces/IAuthMiddleware.js";
import UserRoles from "../../../modules/identity/domain/enums/UserRoles.js";
import { IUserRepository } from "../../../modules/identity/application/interfaces/IUserRepository.js";

export class AuthMiddlewares implements IAuthMiddleware {
  constructor(
    private tokenService: ITokenServices,
    private userRepo: IUserRepository,
  ) {}

  isAuthenticated = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next(new AppError("Authentication token required", 401));
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return next(new AppError("Authentication token required", 401));
    }

    const user = await this.tokenService.verify(token);

    if (!user) {
      return next(new AppError("Invalid token", 401));
    }

    const userAuthContext = await this.userRepo.getAuthContextById(user.id);

    if (
      !userAuthContext?.isActive ||
      userAuthContext.school?.isActive === false
    ) {
      return next(
        new AppError(
          "User or school is inactive please contact your school or administrator",
          401,
        ),
      );
    }

    req.user = user;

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
