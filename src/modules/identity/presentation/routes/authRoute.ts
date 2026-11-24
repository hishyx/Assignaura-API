import { Router } from "express";
import AuthController from "../controllers/AuthController.js";

export default function authRoutesFactory(authControllers: AuthController) {
  const routes = Router();

  routes.route("/login").post(authControllers.loginHandler);

  return routes;
}
