import express from "express";
import ErrorHandlerMiddleware from "./shared/presentation/middlewares/errorHandler.js";
import { authRoutes } from "./bootstrap/container.js";
const app = express();
app.use(express.json());
app.use("/api/auth/", authRoutes);
// Global Error Handler
app.use(ErrorHandlerMiddleware);
export default app;
//# sourceMappingURL=app.js.map