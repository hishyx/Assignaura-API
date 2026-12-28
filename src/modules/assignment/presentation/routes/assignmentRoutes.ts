import { Router } from "express";
import { Multer } from "multer";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { AuthMiddlewares } from "../../../../shared/presentation/middlewares/authMiddleware.js";
import AssignmentController from "../controllers/AssignmentController.js";

export default function assignmentRoutesFactory(
  assignmentController: AssignmentController,
  authMiddleware: AuthMiddlewares,
  attachmentUploader: Multer,
) {
  const routes = Router();

  routes
    .route("/")
    .get(
      authMiddleware.isAuthorizedFactory(UserRoles.TEACHER),
      assignmentController.getAssignments,
    )
    .post(
      authMiddleware.isAuthorizedFactory(UserRoles.TEACHER),
      attachmentUploader.array("attachments", 5),
      assignmentController.createAssignment,
    );

  routes
    .route("/my")
    .get(
      authMiddleware.isAuthorizedFactory(UserRoles.STUDENT),
      assignmentController.getMyAssignments,
    );

  routes
    .route("/my/:id")
    .get(
      authMiddleware.isAuthorizedFactory(UserRoles.STUDENT),
      assignmentController.getMyAssignmentById,
    );

  routes
    .route("/submissions/:submissionId/evaluate")
    .post(
      authMiddleware.isAuthorizedFactory(UserRoles.TEACHER),
      attachmentUploader.array("attachments", 5),
      assignmentController.evaluateSubmission,
    );

  routes
    .route("/submissions/:submissionId/evaluation/attachments/:attachmentId/url")
    .get(
      authMiddleware.isAuthorizedFactory(UserRoles.TEACHER, UserRoles.STUDENT),
      assignmentController.getEvaluationAttachmentUrl,
    );

  routes
    .route("/:id/submit")
    .post(
      authMiddleware.isAuthorizedFactory(UserRoles.STUDENT),
      attachmentUploader.array("attachments", 5),
      assignmentController.submitAssignment,
    );

  routes
    .route("/:id/submissions")
    .get(
      authMiddleware.isAuthorizedFactory(UserRoles.TEACHER),
      assignmentController.getAssignmentSubmissions,
    );

  routes
    .route("/:id/submissions/:submissionId/attachments/:attachmentId/url")
    .get(
      authMiddleware.isAuthorizedFactory(UserRoles.TEACHER, UserRoles.STUDENT),
      assignmentController.getSubmissionAttachmentUrl,
    );

  routes
    .route("/:id/attachments/:attachmentId/url")
    .get(
      authMiddleware.isAuthorizedFactory(UserRoles.TEACHER, UserRoles.STUDENT),
      assignmentController.getAssignmentAttachmentUrl,
    );

  routes
    .route("/:id")
    .get(
      authMiddleware.isAuthorizedFactory(UserRoles.TEACHER),
      assignmentController.getAssignmentById,
    )
    .patch(
      authMiddleware.isAuthorizedFactory(UserRoles.TEACHER),
      attachmentUploader.array("attachments", 5),
      assignmentController.editAssignment,
    );

  return routes;
}
