import { Router } from "express";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { AuthMiddlewares } from "../../../../shared/presentation/middlewares/authMiddleware.js";
import AttendanceController from "../controllers/AttendanceController.js";

export default function attendanceRoutesFactory(
  attendanceController: AttendanceController,
  authMiddleware: AuthMiddlewares,
) {
  const routes = Router();

  routes.use(authMiddleware.isAuthenticated);

  routes
    .route("/classroom/:classroomId")
    .get(
      authMiddleware.isAuthorizedFactory(
        UserRoles.SCHOOL_ADMIN,
        UserRoles.TEACHER,
      ),
      attendanceController.getClassroomAttendance,
    );

  routes
    .route("/student/:studentId")
    .get(
      authMiddleware.isAuthorizedFactory(UserRoles.TEACHER, UserRoles.STUDENT),
      attendanceController.getStudentAttendance,
    );

  routes
    .route("/classroom/:classroomId/students/:studentId")
    .post(
      authMiddleware.isAuthorizedFactory(
        UserRoles.SCHOOL_ADMIN,
        UserRoles.TEACHER,
      ),
      attendanceController.markAttendance,
    );

  return routes;
}
