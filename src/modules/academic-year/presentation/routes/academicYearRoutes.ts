import { Router } from "express";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { AuthMiddlewares } from "../../../../shared/presentation/middlewares/authMiddleware.js";
import AcademicYearController from "../controllers/AcademicYearController.js";

export default function academicYearRoutesFactory(
  academicYearController: AcademicYearController,
  authMiddleware: AuthMiddlewares,
) {
  const routes = Router();

  routes.use(authMiddleware.isAuthenticated);

  routes
    .route("/")
    .get(
      authMiddleware.isAuthorizedFactory(
        UserRoles.SCHOOL_ADMIN,
        UserRoles.TEACHER,
      ),
      academicYearController.getAcademicYears,
    )
    .post(
      authMiddleware.isAuthorizedFactory(UserRoles.SCHOOL_ADMIN),
      academicYearController.createAcademicYear,
    );

  routes
    .route("/:id")
    .patch(
      authMiddleware.isAuthorizedFactory(UserRoles.SCHOOL_ADMIN),
      academicYearController.editAcademicYear,
    );

  return routes;
}
