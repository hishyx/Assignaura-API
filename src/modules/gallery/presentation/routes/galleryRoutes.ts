import { Router } from "express";
import { Multer } from "multer";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { AuthMiddlewares } from "../../../../shared/presentation/middlewares/authMiddleware.js";
import GalleryController from "../controllers/GalleryController.js";

export default function galleryRoutesFactory(
  galleryController: GalleryController,
  authMiddleware: AuthMiddlewares,
  uploader: Multer,
) {
  const routes = Router();

  routes.use(authMiddleware.isAuthenticated);

  routes
    .route("/")
    .get(galleryController.getUploads)
    .post(
      authMiddleware.isAuthorizedFactory(UserRoles.SCHOOL_ADMIN),
      uploader.single("image"),
      galleryController.uploadImage,
    );

  routes.route("/:id").get(galleryController.getUploadById);

  routes
    .route("/:publicKey")
    .delete(
      authMiddleware.isAuthorizedFactory(UserRoles.SCHOOL_ADMIN),
      galleryController.deleteImage,
    );

  return routes;
}
