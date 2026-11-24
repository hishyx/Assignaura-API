import UserRepository from "../modules/identity/infrastructure/repositories/UserRepository.js";
import LoginUser from "../modules/identity/application/use-cases/LoginUser.js";
import BcryptServices from "../modules/identity/infrastructure/services/bcrypt.js";
import AuthController from "../modules/identity/presentation/controllers/AuthController.js";
import JWTTokenServices from "../modules/identity/infrastructure/services/jwt.js";
import authRoutesFactory from "../modules/identity/presentation/routes/authRoute.js";
const userRepository = new UserRepository();
const bcryptHashingService = new BcryptServices();
const jwtServices = new JWTTokenServices();
export const identityUseCases = {
    login: new LoginUser(userRepository, bcryptHashingService, jwtServices),
};
const authControllers = new AuthController(identityUseCases);
export const authRoutes = authRoutesFactory(authControllers);
//# sourceMappingURL=container.js.map