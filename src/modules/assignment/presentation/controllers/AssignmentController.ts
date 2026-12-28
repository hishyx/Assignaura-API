import { Request, Response } from "express";
import AppError from "../../../../shared/application/AppError.js";
import {
  extractAttachmentFiles,
  parseJsonField,
  parseOptionalBoolean,
  parseValidUUID,
} from "../../../../shared/presentation/utils/requestParsers.js";
import CreateAssignment from "../../application/use-cases/CreateAssignment.js";
import EditAssignment from "../../application/use-cases/EditAssignment.js";
import EvaluateSubmission from "../../application/use-cases/EvaluateSubmission.js";
import GetAssignmentAttachmentUrl from "../../application/use-cases/GetAssignmentAttachmentUrl.js";
import GetAssignmentById from "../../application/use-cases/GetAssignmentById.js";
import GetAssignments from "../../application/use-cases/GetAssignments.js";
import GetAssignmentSubmissions from "../../application/use-cases/GetAssignmentSubmissions.js";
import GetEvaluationAttachmentUrl from "../../application/use-cases/GetEvaluationAttachmentUrl.js";
import GetStudentAssignmentById from "../../application/use-cases/GetStudentAssignmentById.js";
import GetStudentAssignments from "../../application/use-cases/GetStudentAssignments.js";
import GetSubmissionAttachmentUrl from "../../application/use-cases/GetSubmissionAttachmentUrl.js";
import SubmitAssignment from "../../application/use-cases/SubmitAssignment.js";
import {
  createAssignmentSchema,
  editAssignmentSchema,
  evaluateSubmissionSchema,
  getAssignmentsQuerySchema,
  submitAssignmentSchema,
} from "../validators/assignmentSchema.js";

export default class AssignmentController {
  constructor(
    private readonly getAssignmentsUseCase: GetAssignments,
    private readonly getAssignmentByIdUseCase: GetAssignmentById,
    private readonly createAssignmentUseCase: CreateAssignment,
    private readonly editAssignmentUseCase: EditAssignment,
    private readonly getStudentAssignmentsUseCase: GetStudentAssignments,
    private readonly getStudentAssignmentByIdUseCase: GetStudentAssignmentById,
    private readonly getAssignmentAttachmentUrlUseCase: GetAssignmentAttachmentUrl,
    private readonly submitAssignmentUseCase: SubmitAssignment,
    private readonly getAssignmentSubmissionsUseCase: GetAssignmentSubmissions,
    private readonly getSubmissionAttachmentUrlUseCase: GetSubmissionAttachmentUrl,
    private readonly evaluateSubmissionUseCase: EvaluateSubmission,
    private readonly getEvaluationAttachmentUrlUseCase: GetEvaluationAttachmentUrl,
  ) {}

  getAssignments = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const { teachingAssignmentId, status } = getAssignmentsQuerySchema.parse(
      req.query,
    );

    const result = await this.getAssignmentsUseCase.execute({
      teacherId: req.user.id,
      teachingAssignmentId,
      status,
    });

    res.status(200).json({ success: true, data: result });
  };

  getMyAssignments = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const result = await this.getStudentAssignmentsUseCase.execute(req.user.id);

    res.status(200).json({ success: true, data: result });
  };

  getMyAssignmentById = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const assignmentId = parseValidUUID(
      req.params.id,
      "Assignment ID is required",
      "Invalid assignment ID",
    );

    const result = await this.getStudentAssignmentByIdUseCase.execute(
      assignmentId,
      req.user.id,
    );

    res.status(200).json({ success: true, data: result });
  };

  getAssignmentById = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const assignmentId = parseValidUUID(
      req.params.id,
      "Assignment ID is required",
      "Invalid assignment ID",
    );

    const result = await this.getAssignmentByIdUseCase.execute(
      assignmentId,
      req.user.id,
    );

    res.status(200).json({ success: true, data: result });
  };

  createAssignment = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const attachments = extractAttachmentFiles(req);
    const data = createAssignmentSchema.parse({
      ...req.body,
      allowLateSubmissions: parseOptionalBoolean(
        req.body?.allowLateSubmissions,
        "allowLateSubmissions",
      ),
      attachments,
    });

    const result = await this.createAssignmentUseCase.execute({
      teacherId: req.user.id,
      ...data,
    });

    res.status(201).json({ success: true, data: result });
  };

  editAssignment = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const assignmentId = parseValidUUID(
      req.params.id,
      "Assignment ID is required",
      "Invalid assignment ID",
    );

    const attachments = extractAttachmentFiles(req);
    const data = editAssignmentSchema.parse({
      ...req.body,
      allowLateSubmissions: parseOptionalBoolean(
        req.body?.allowLateSubmissions,
        "allowLateSubmissions",
      ),
      attachmentsToRemove: parseJsonField(
        req.body?.attachmentsToRemove,
        "Invalid attachmentsToRemove JSON payload",
      ),
      attachments,
    });

    const result = await this.editAssignmentUseCase.execute(
      assignmentId,
      data,
      req.user.id,
    );

    res.status(200).json({ success: true, data: result });
  };

  getAssignmentAttachmentUrl = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const assignmentId = parseValidUUID(
      req.params.id,
      "Assignment ID is required",
      "Invalid assignment ID",
    );

    const attachmentId = parseValidUUID(
      req.params.attachmentId,
      "Attachment ID is required",
      "Invalid attachment ID",
    );

    const result = await this.getAssignmentAttachmentUrlUseCase.execute(
      assignmentId,
      attachmentId,
      {
        userId: req.user.id,
        role: req.user.role,
      },
    );

    res.status(200).json({ success: true, data: result });
  };

  submitAssignment = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const assignmentId = parseValidUUID(
      req.params.id,
      "Assignment ID is required",
      "Invalid assignment ID",
    );

    const attachments = extractAttachmentFiles(req);
    const data = submitAssignmentSchema.parse({
      description: req.body?.description,
      attachments,
      attachmentsToRemove: parseJsonField(
        req.body?.attachmentsToRemove,
        "Invalid attachmentsToRemove JSON payload",
      ),
    });

    const result = await this.submitAssignmentUseCase.execute({
      assignmentId,
      studentId: req.user.id,
      description: data.description,
      attachments: data.attachments,
      attachmentsToRemove: data.attachmentsToRemove,
    });

    res.status(200).json({ success: true, data: result });
  };

  getAssignmentSubmissions = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const assignmentId = parseValidUUID(
      req.params.id,
      "Assignment ID is required",
      "Invalid assignment ID",
    );

    const result = await this.getAssignmentSubmissionsUseCase.execute(
      assignmentId,
      req.user.id,
    );

    res.status(200).json({ success: true, data: result });
  };

  getSubmissionAttachmentUrl = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const assignmentId = parseValidUUID(
      req.params.id,
      "Assignment ID is required",
      "Invalid assignment ID",
    );

    const submissionId = parseValidUUID(
      req.params.submissionId,
      "Submission ID is required",
      "Invalid submission ID",
    );

    const attachmentId = parseValidUUID(
      req.params.attachmentId,
      "Attachment ID is required",
      "Invalid attachment ID",
    );

    const result = await this.getSubmissionAttachmentUrlUseCase.execute(
      assignmentId,
      submissionId,
      attachmentId,
      {
        userId: req.user.id,
        role: req.user.role,
      },
    );

    res.status(200).json({ success: true, data: result });
  };

  evaluateSubmission = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const submissionId = parseValidUUID(
      req.params.submissionId,
      "Submission ID is required",
      "Invalid submission ID",
    );

    const attachments = extractAttachmentFiles(req);
    const data = evaluateSubmissionSchema.parse({
      ...req.body,
      publish: parseOptionalBoolean(req.body?.publish, "publish"),
      attachmentsToRemove: parseJsonField(
        req.body?.attachmentsToRemove,
        "Invalid attachmentsToRemove JSON payload",
      ),
      attachments,
    });

    const result = await this.evaluateSubmissionUseCase.execute({
      submissionId,
      teacherId: req.user.id,
      marksObtained: data.marksObtained,
      feedback: data.feedback,
      publish: data.publish,
      attachments: data.attachments,
      attachmentsToRemove: data.attachmentsToRemove,
    });

    res.status(200).json({ success: true, data: result });
  };

  getEvaluationAttachmentUrl = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const submissionId = parseValidUUID(
      req.params.submissionId,
      "Submission ID is required",
      "Invalid submission ID",
    );

    const attachmentId = parseValidUUID(
      req.params.attachmentId,
      "Attachment ID is required",
      "Invalid attachment ID",
    );

    const result = await this.getEvaluationAttachmentUrlUseCase.execute(
      submissionId,
      attachmentId,
      {
        userId: req.user.id,
        role: req.user.role,
      },
    );

    res.status(200).json({ success: true, data: result });
  };
}
