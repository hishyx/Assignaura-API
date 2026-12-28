import AppError from "../../../../shared/application/AppError.js";
import { IStorageProvider } from "../../../../shared/application/interfaces/IStorageProvider.js";
import {
  SubmissionItemDTO,
  SubmitAssignmentDTO,
} from "../dtos/assignmentDto.js";
import { IAssignmentRepository } from "../interfaces/IAssignmentRepository.js";
import {
  cleanupAttachmentKeys,
  uploadAttachmentBatch,
} from "../utils/attachmentStorage.js";

export default class SubmitAssignment {
  constructor(
    private readonly assignmentRepo: Pick<
      IAssignmentRepository,
      | "getAssignmentSubmissionContext"
      | "isStudentEnrolledInClassroom"
      | "upsertSubmission"
    >,
    private readonly storageProvider: IStorageProvider,
  ) {}

  execute = async (data: SubmitAssignmentDTO): Promise<SubmissionItemDTO> => {
    const context = await this.assignmentRepo.getAssignmentSubmissionContext(
      data.assignmentId,
      data.studentId,
    );

    if (!context || context.status !== "PUBLISHED") {
      throw new AppError("Assignment not found", 404);
    }

    const isEnrolled = await this.assignmentRepo.isStudentEnrolledInClassroom(
      data.studentId,
      context.classroomId,
    );

    if (!isEnrolled) {
      throw new AppError("Forbidden", 403);
    }

    if (
      context.dueAt &&
      new Date() > context.dueAt &&
      !context.allowLateSubmissions
    ) {
      throw new AppError("Assignment submission deadline has passed", 400);
    }

    if (context.existingSubmission?.status === "EVALUATED") {
      throw new AppError("Cannot modify an already evaluated submission", 400);
    }

    const existingAttachments = context.existingSubmission?.attachments ?? [];
    const removeSet = new Set(data.attachmentsToRemove ?? []);
    const remainingAttachments = existingAttachments.filter(
      (attachment) => !removeSet.has(attachment.id),
    );
    const staleKeys = existingAttachments
      .filter((attachment) => removeSet.has(attachment.id))
      .map((attachment) => attachment.fileKey);

    const normalizedDescription =
      data.description !== undefined ? data.description || null : undefined;
    const effectiveDescription =
      normalizedDescription !== undefined
        ? normalizedDescription
        : (context.existingSubmission?.description ?? null);

    if (
      remainingAttachments.length === 0 &&
      data.attachments.length === 0 &&
      !effectiveDescription
    ) {
      throw new AppError("At least one submission file or description is required", 400);
    }

    const maxSequence = remainingAttachments.reduce(
      (max, attachment) => Math.max(max, attachment.sequence),
      -1,
    );

    const attachmentInputs = await uploadAttachmentBatch(
      this.storageProvider,
      data.attachments,
      `schools/${context.schoolId}/submissions/${context.id}`,
      maxSequence + 1,
    );

    try {
      const submission = await this.assignmentRepo.upsertSubmission({
        assignmentId: context.id,
        studentId: data.studentId,
        ...(normalizedDescription !== undefined && {
          description: normalizedDescription,
        }),
        attachments: attachmentInputs,
        attachmentsToRemove: data.attachmentsToRemove,
      });

      await cleanupAttachmentKeys(this.storageProvider, staleKeys);

      return submission;
    } catch (error) {
      await cleanupAttachmentKeys(
        this.storageProvider,
        attachmentInputs.map((item) => item.fileKey),
      );
      throw error;
    }
  };
}
