import { Router } from "express";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { AuthMiddlewares } from "../../../../shared/presentation/middlewares/authMiddleware.js";
import SubjectController from "../controllers/SubjectController.js";

export default function subjectRoutesFactory(
  subjectController: SubjectController,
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
      subjectController.getSubjects,
    )
    .post(
      authMiddleware.isAuthorizedFactory(UserRoles.SCHOOL_ADMIN),
      subjectController.createSubject,
    );

  routes
    .route("/:id")
    .patch(
      authMiddleware.isAuthorizedFactory(UserRoles.SCHOOL_ADMIN),
      subjectController.editSubject,
    )
    .delete(
      authMiddleware.isAuthorizedFactory(UserRoles.SCHOOL_ADMIN),
      subjectController.deleteSubject,
    );

  return routes;
}
