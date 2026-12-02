import { NextFunction, Request, Response } from "express";
import UserRoles from "../../../modules/identity/domain/enums/UserRoles.js";

export default interface IAuthMiddleware {
  isAuthenticated(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void>;

  isAuthorizedFactory(
    ...roles: UserRoles[]
  ): (req: Request, res: Response, next: NextFunction) => Promise<void>;
}
