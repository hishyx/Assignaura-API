import { Router } from "express";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { AuthMiddlewares } from "../../../../shared/presentation/middlewares/authMiddleware.js";
import AssignmentController from "../controllers/AssignmentController.js";

export default function assignmentRoutesFactory(
  assignmentController: AssignmentController,
  authMiddleware: AuthMiddlewares,
) {
  const routes = Router();

  routes.use(authMiddleware.isAuthenticated);

  routes
    .route("/")
    .get(
      authMiddleware.isAuthorizedFactory(UserRoles.TEACHER),
      assignmentController.getAssignments,
    )
    .post(
      authMiddleware.isAuthorizedFactory(UserRoles.TEACHER),
      assignmentController.createAssignment,
    );

  routes
    .route("/my")
    .get(
      authMiddleware.isAuthorizedFactory(UserRoles.STUDENT),
      assignmentController.getMyAssignments,
    );

  routes
    .route("/my/:id")
    .get(
      authMiddleware.isAuthorizedFactory(UserRoles.STUDENT),
      assignmentController.getMyAssignmentById,
    );

  routes
    .route("/:id")
    .get(
      authMiddleware.isAuthorizedFactory(UserRoles.TEACHER),
      assignmentController.getAssignmentById,
    )
    .patch(
      authMiddleware.isAuthorizedFactory(UserRoles.TEACHER),
      assignmentController.editAssignment,
    );

  return routes;
}
