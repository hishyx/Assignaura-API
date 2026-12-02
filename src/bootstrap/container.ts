import UserRepository from "../modules/identity/infrastructure/repositories/UserRepository.js";

import LoginUser from "../modules/identity/application/use-cases/LoginUser.js";
import GetMe from "../modules/identity/application/use-cases/GetMe.js";
import BcryptServices from "../shared/infrastructure/services/bcrypt.js";
import AuthController from "../modules/identity/presentation/controllers/AuthController.js";
import UserController from "../modules/identity/presentation/controllers/UserController.js";
import JWTTokenServices from "../modules/identity/infrastructure/services/jwt.js";
import authRoutesFactory from "../modules/identity/presentation/routes/authRoute.js";
import userRoutesFactory from "../modules/identity/presentation/routes/userRoutes.js";
import { AuthMiddlewares } from "../shared/presentation/middlewares/authMiddleware.js";
import { createNewSchool } from "../modules/school/application/use-cases/createSchool.js";
import SchoolRepository from "../modules/school/infrastructure/repositories/SchoolRepository.js";
import { SchoolController } from "../modules/school/presentation/controllers/schoolControllers.js";
import schoolRoutesFactory from "../modules/school/presentation/routes/schoolRoutes.js";
import { fileUploadFactory } from "../shared/presentation/middlewares/fileUpload.js";
import ImageUploadService from "../shared/infrastructure/services/cloudinaryUploader.js";

const userRepository = new UserRepository();
const bcryptHashingService = new BcryptServices();
const jwtServices = new JWTTokenServices();
export const authMiddleware = new AuthMiddlewares(jwtServices, userRepository);

const ImageUploaderMiddleware = fileUploadFactory(
  ["image/jpeg", "image/png", "image/webp"],
  "Only JPEG, PNG and WEBP images are allowed",
  2,
);

const imageUploaderService = new ImageUploadService();

const schoolRepo = new SchoolRepository();

const authUseCases = {
  login: new LoginUser(userRepository, bcryptHashingService, jwtServices),
};

const userUseCases = {
  getMe: new GetMe(userRepository),
};

const schoolUseCases = {
  createSchool: new createNewSchool(
    schoolRepo,
    bcryptHashingService,
    imageUploaderService,
  ),
};

const schoolController = new SchoolController(schoolUseCases);

const authController = new AuthController(authUseCases);
const userController = new UserController(userUseCases);

export const authRoutes = authRoutesFactory(authController);
export const userRoutes = userRoutesFactory(userController, authMiddleware);
export const schoolRoutes = schoolRoutesFactory(
  schoolController,
  authMiddleware,
  ImageUploaderMiddleware,
);
