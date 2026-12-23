import { Router } from "express";
import { Multer } from "multer";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { AuthMiddlewares } from "../../../../shared/presentation/middlewares/authMiddleware.js";
import PortionController from "../controllers/PortionController.js";

export default function portionRoutesFactory(
  portionController: PortionController,
  authMiddleware: AuthMiddlewares,
  attachmentUploader: Multer,
) {
  const routes = Router();

  routes.use(authMiddleware.isAuthenticated);

  routes
    .route("/")
    .get(
      authMiddleware.isAuthorizedFactory(
        UserRoles.SCHOOL_ADMIN,
        UserRoles.TEACHER,
        UserRoles.STUDENT,
      ),
      portionController.getPortions,
    )
    .post(
      authMiddleware.isAuthorizedFactory(UserRoles.TEACHER),
      attachmentUploader.array("attachments", 5),
      portionController.createPortion,
    );

  routes
    .route("/:id")
    .get(
      authMiddleware.isAuthorizedFactory(
        UserRoles.SCHOOL_ADMIN,
        UserRoles.TEACHER,
        UserRoles.STUDENT,
      ),
      portionController.getPortionById,
    )
    .patch(
      authMiddleware.isAuthorizedFactory(UserRoles.TEACHER),
      attachmentUploader.array("attachments", 5),
      portionController.editPortion,
    );

  return routes;
}
