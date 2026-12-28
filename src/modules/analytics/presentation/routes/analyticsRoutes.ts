import { Router } from "express";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { AuthMiddlewares } from "../../../../shared/presentation/middlewares/authMiddleware.js";
import { AnalyticsController } from "../controllers/AnalyticsController.js";

export default function analyticsRoutesFactory(
  analyticsController: AnalyticsController,
  authMiddlewares: AuthMiddlewares,
) {
  const routes = Router();

  routes
    .route("/health")
    .get(
      authMiddlewares.isAuthorizedFactory(UserRoles.PLATFORM_ADMIN),
      analyticsController.getInfrastructureHealth,
    );

  routes
    .route("/platform")
    .get(
      authMiddlewares.isAuthorizedFactory(UserRoles.PLATFORM_ADMIN),
      analyticsController.getPlatformAnalytics,
    );

  routes
    .route("/school")
    .get(
      authMiddlewares.isAuthorizedFactory(UserRoles.SCHOOL_ADMIN),
      analyticsController.getSchoolAnalytics,
    );

  routes
    .route("/teacher")
    .get(
      authMiddlewares.isAuthorizedFactory(UserRoles.TEACHER),
      analyticsController.getTeacherAnalytics,
    );

  routes
    .route("/student")
    .get(
      authMiddlewares.isAuthorizedFactory(UserRoles.STUDENT),
      analyticsController.getStudentAnalytics,
    );

  return routes;
}
