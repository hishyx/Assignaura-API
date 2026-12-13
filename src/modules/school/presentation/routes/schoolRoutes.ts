import { Router } from "express";
import { Multer } from "multer";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { AuthMiddlewares } from "../../../../shared/presentation/middlewares/authMiddleware.js";
import { SchoolController } from "../controllers/schoolControllers.js";

export default function schoolRoutesFactory(
  schoolControllers: SchoolController,
  authMiddlewares: AuthMiddlewares,
  uploader: Multer,
) {
  const routes = Router();

  routes.route("/requests").post(schoolControllers.createSchoolRequest);

  routes.use(authMiddlewares.isAuthenticated);

  routes
    .route("/")
    .post(
      authMiddlewares.isAuthorizedFactory(UserRoles.PLATFORM_ADMIN),
      uploader.fields([
        { name: "logo", maxCount: 1 },
        { name: "banner", maxCount: 1 },
      ]),
      schoolControllers.createSchool,
    )
    .get(
      authMiddlewares.isAuthorizedFactory(UserRoles.PLATFORM_ADMIN),
      schoolControllers.getAllSchools,
    );

  routes
    .route("/requests")
    .get(
      authMiddlewares.isAuthorizedFactory(UserRoles.PLATFORM_ADMIN),
      schoolControllers.getSchoolRequests,
    );

  routes
    .route("/:id")
    .get(
      authMiddlewares.isAuthorizedFactory(...Object.values(UserRoles)),
      schoolControllers.getSchoolInfo,
    )
    .patch(
      authMiddlewares.isAuthorizedFactory(
        UserRoles.PLATFORM_ADMIN,
        UserRoles.SCHOOL_ADMIN,
      ),
      uploader.fields([
        { name: "logo", maxCount: 1 },
        { name: "banner", maxCount: 1 },
      ]),
      schoolControllers.editSchool,
    )
    .delete(
      authMiddlewares.isAuthorizedFactory(UserRoles.PLATFORM_ADMIN),
      schoolControllers.deleteSchool,
    );

  return routes;
}
