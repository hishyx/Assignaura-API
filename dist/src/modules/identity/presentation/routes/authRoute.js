import { Router } from "express";
export default function authRoutesFactory(authControllers) {
    const routes = Router();
    routes.route("/login").post(authControllers.loginHandler);
    return routes;
}
//# sourceMappingURL=authRoute.js.map