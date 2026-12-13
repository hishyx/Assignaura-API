import { Router } from "express";
import AuthController from "../controllers/AuthController.js";

export default function authRoutesFactory(authControllers: AuthController) {
  const routes = Router();

  routes.route("/login").post(authControllers.loginHandler);
  routes.route("/logout").post(authControllers.logoutHandler);
  routes.route("/send-otp").post(authControllers.sendOtpHandler);
  routes.route("/verify-otp").post(authControllers.verifyOtpHandler);

  return routes;
}
