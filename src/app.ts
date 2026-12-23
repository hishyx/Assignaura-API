import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import ErrorHandlerMiddleware from "./shared/presentation/middlewares/errorHandler.js";
import {
  academicYearRoutes,
  analyticsRoutes,
  assignmentRoutes,
  attendanceRoutes,
  authRoutes,
  classroomRoutes,
  galleryRoutes,
  portionRoutes,
  schoolRoutes,
  subjectRoutes,
  teachingAssignmentRoutes,
  timetableRoutes,
  userRoutes,
} from "./bootstrap/container.js";

const app = express();

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
      "https://assignaura-web-app.vercel.app",
    ],
    credentials: true,
  }),
);

app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.use("/api/auth/", authRoutes);
app.use("/api/user/", userRoutes);
app.use("/api/school/", schoolRoutes);
app.use("/api/classroom/", classroomRoutes);
app.use("/api/subject/", subjectRoutes);
app.use("/api/teaching-assignment/", teachingAssignmentRoutes);
app.use("/api/academic-year/", academicYearRoutes);
app.use("/api/assignment/", assignmentRoutes);
app.use("/api/timetable/", timetableRoutes);
app.use("/api/attendance/", attendanceRoutes);
app.use("/api/gallery/", galleryRoutes);
app.use("/api/portion/", portionRoutes);
app.use("/api/analytics/", analyticsRoutes);

// Global Error Handler
app.use(ErrorHandlerMiddleware);

export default app;
