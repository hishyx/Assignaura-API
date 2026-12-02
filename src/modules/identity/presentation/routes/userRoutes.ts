import { Router } from "express";
import UserController from "../controllers/UserController.js";
import IAuthMiddleware from "../../../../shared/presentation/interfaces/IAuthMiddleware.js";

export default function userRoutesFactory(
  userControllers: UserController,
  authMiddleware: IAuthMiddleware,
) {
  const routes = Router();

  routes
    .route("/me")
    .get(authMiddleware.isAuthenticated, userControllers.getMe);

  return routes;
}
