import { Router } from "express";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { AuthMiddlewares } from "../../../../shared/presentation/middlewares/authMiddleware.js";
import TimetableController from "../controllers/TimetableController.js";

export default function timetableRoutesFactory(
  timetableController: TimetableController,
  authMiddleware: AuthMiddlewares,
) {
  const routes = Router();

  routes.use(authMiddleware.isAuthenticated);

  routes
    .route("/my")
    .get(
      authMiddleware.isAuthorizedFactory(UserRoles.TEACHER),
      timetableController.getMyTimeTable,
    );

  routes
    .route("/off-days")
    .get(
      authMiddleware.isAuthorizedFactory(
        UserRoles.SCHOOL_ADMIN,
        UserRoles.TEACHER,
        UserRoles.STUDENT,
      ),
      timetableController.getOffDays,
    );

  routes
    .route("/templates")
    .get(
      authMiddleware.isAuthorizedFactory(
        UserRoles.SCHOOL_ADMIN,
        UserRoles.TEACHER,
      ),
      timetableController.getTemplates,
    )
    .post(
      authMiddleware.isAuthorizedFactory(UserRoles.SCHOOL_ADMIN),
      timetableController.createTemplate,
    );

  routes
    .route("/templates/:id")
    .get(
      authMiddleware.isAuthorizedFactory(
        UserRoles.SCHOOL_ADMIN,
        UserRoles.TEACHER,
      ),
      timetableController.getTemplateById,
    )
    .patch(
      authMiddleware.isAuthorizedFactory(UserRoles.SCHOOL_ADMIN),
      timetableController.editTemplate,
    )
    .delete(
      authMiddleware.isAuthorizedFactory(UserRoles.SCHOOL_ADMIN),
      timetableController.deleteTemplate,
    );

  routes
    .route("/classroom/:classroomId/entries")
    .get(
      authMiddleware.isAuthorizedFactory(
        UserRoles.SCHOOL_ADMIN,
        UserRoles.TEACHER,
        UserRoles.STUDENT,
      ),
      timetableController.getClassroomEntries,
    )
    .post(
      authMiddleware.isAuthorizedFactory(
        UserRoles.SCHOOL_ADMIN,
        UserRoles.TEACHER,
      ),
      timetableController.createEntry,
    );

  return routes;
}
