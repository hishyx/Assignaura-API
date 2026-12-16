import { Router } from "express";
import { Multer } from "multer";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { AuthMiddlewares } from "../../../../shared/presentation/middlewares/authMiddleware.js";
import UserController from "../controllers/UserController.js";

export default function userRoutesFactory(
  userControllers: UserController,
  authMiddleware: AuthMiddlewares,
  uploader: Multer,
) {
  const routes = Router();

  routes.use(authMiddleware.isAuthenticated);

  routes
    .route("/")
    .get(
      authMiddleware.isAuthorizedFactory(
        UserRoles.PLATFORM_ADMIN,
        UserRoles.SCHOOL_ADMIN,
      ),
      userControllers.getUsers,
    )
    .post(
      authMiddleware.isAuthorizedFactory(
        UserRoles.PLATFORM_ADMIN,
        UserRoles.SCHOOL_ADMIN,
      ),
      uploader.single("profilePic"),
      userControllers.createUser,
    );

  routes.route("/me").get(userControllers.getMe);

  routes
    .route("/account-center")
    .get(userControllers.getAccountCenter)
    .post(userControllers.addToAccountCenter)
    .patch(userControllers.updateAccountCenterPrivacy);

  routes
    .route("/account-center/switch/:id")
    .post(userControllers.switchAccount);

  routes
    .route("/account-center/:id")
    .delete(userControllers.removeFromAccountCenter);

  routes
    .route("/platform-admins")
    .get(
      authMiddleware.isAuthorizedFactory(UserRoles.PLATFORM_ADMIN),
      userControllers.getPlatformAdmins,
    );

  routes
    .route("/school-admins")
    .get(
      authMiddleware.isAuthorizedFactory(
        UserRoles.PLATFORM_ADMIN,
        UserRoles.SCHOOL_ADMIN,
      ),
      userControllers.getSchoolAdmins,
    );

  routes
    .route("/teachers")
    .get(
      authMiddleware.isAuthorizedFactory(UserRoles.SCHOOL_ADMIN),
      userControllers.getTeachers,
    );

  routes
    .route("/students")
    .get(
      authMiddleware.isAuthorizedFactory(
        UserRoles.SCHOOL_ADMIN,
        UserRoles.TEACHER,
      ),
      userControllers.getStudents,
    );

  routes
    .route("/:id")
    .get(userControllers.getUserById)
    .patch(
      authMiddleware.isAuthorizedFactory(
        UserRoles.PLATFORM_ADMIN,
        UserRoles.SCHOOL_ADMIN,
        UserRoles.TEACHER,
      ),
      uploader.single("profilePic"),
      userControllers.editUser,
    )
    .delete(
      authMiddleware.isAuthorizedFactory(
        UserRoles.PLATFORM_ADMIN,
        UserRoles.SCHOOL_ADMIN,
        UserRoles.TEACHER,
      ),
      userControllers.deleteUser,
    );

  return routes;
}
