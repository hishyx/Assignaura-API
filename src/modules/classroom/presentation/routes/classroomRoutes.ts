import { Router } from "express";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { AuthMiddlewares } from "../../../../shared/presentation/middlewares/authMiddleware.js";
import ClassroomController from "../controllers/ClassroomController.js";

export default function classroomRoutesFactory(
  classroomController: ClassroomController,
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
      classroomController.getClassrooms,
    )
    .post(
      authMiddleware.isAuthorizedFactory(UserRoles.SCHOOL_ADMIN),
      classroomController.createClassroom,
    );

  routes
    .route("/:id")
    .get(
      authMiddleware.isAuthorizedFactory(
        UserRoles.SCHOOL_ADMIN,
        UserRoles.TEACHER,
      ),
      classroomController.getClassroomById,
    )
    .patch(
      authMiddleware.isAuthorizedFactory(UserRoles.SCHOOL_ADMIN),
      classroomController.editClassroom,
    )
    .delete(
      authMiddleware.isAuthorizedFactory(UserRoles.SCHOOL_ADMIN),
      classroomController.deleteClassroom,
    );

  return routes;
}
