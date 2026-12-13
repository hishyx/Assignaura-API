import { Router } from "express";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { AuthMiddlewares } from "../../../../shared/presentation/middlewares/authMiddleware.js";
import TeachingAssignmentController from "../controllers/TeachingAssignmentController.js";

export default function teachingAssignmentRoutesFactory(
  teachingAssignmentController: TeachingAssignmentController,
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
      teachingAssignmentController.getTeachingAssignments,
    )
    .post(
      authMiddleware.isAuthorizedFactory(UserRoles.SCHOOL_ADMIN),
      teachingAssignmentController.createTeachingAssignment,
    );

  routes
    .route("/:id")
    .patch(
      authMiddleware.isAuthorizedFactory(UserRoles.SCHOOL_ADMIN),
      teachingAssignmentController.editTeachingAssignment,
    )
    .delete(
      authMiddleware.isAuthorizedFactory(UserRoles.SCHOOL_ADMIN),
      teachingAssignmentController.deleteTeachingAssignment,
    );

  return routes;
}
