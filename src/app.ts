import express from "express";
import ErrorHandlerMiddleware from "./shared/presentation/middlewares/errorHandler.js";
import { authRoutes, schoolRoutes, userRoutes } from "./bootstrap/container.js";

const app = express();

app.use(express.json());

app.use("/api/auth/", authRoutes);
app.use("/api/user/", userRoutes);
app.use("/api/school/", schoolRoutes);

// Global Error Handler
app.use(ErrorHandlerMiddleware);

export default app;
