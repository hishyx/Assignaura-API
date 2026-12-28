import { RequestHandler, Router } from "express";
import AuthController from "../controllers/AuthController.js";

export default function authRoutesFactory(
  authControllers: AuthController,
  loginRequestLimiter: RequestHandler,
) {
  const routes = Router();

  routes
    .route("/login")
    .post(loginRequestLimiter, authControllers.loginHandler);
  routes.route("/logout").post(authControllers.logoutHandler);

  //Disabled for now for the mvp

  // routes.route("/send-otp").post(authControllers.sendOtpHandler);
  // routes.route("/verify-otp").post(authControllers.verifyOtpHandler);

  return routes;
}
