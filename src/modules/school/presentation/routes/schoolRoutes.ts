import { Router } from "express";
import { SchoolController } from "../controllers/schoolControllers.js";
import { AuthMiddlewares } from "../../../../shared/presentation/middlewares/authMiddleware.js";
import UserRoles from "../../../identity/domain/enums/UserRoles.js";

export default function schoolRoutesFactory(
  schoolControllers: SchoolController,
  authMiddlewares: AuthMiddlewares,
  uploader: any,
) {
  const routes = Router();

  routes.use(authMiddlewares.isAuthenticated);

  routes.route("/").post(
    authMiddlewares.isAuthorizedFactory(UserRoles.PLATFORM_ADMIN),
    uploader.fields([
      { name: "logo", maxCount: 1 },
      { name: "banner", maxCount: 1 },
    ]),
    schoolControllers.createSchool,
  );

  return routes;
}
