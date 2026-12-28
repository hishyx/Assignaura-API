import AppError from "../../../../shared/application/AppError.js";
import { IStorageProvider } from "../../../../shared/application/interfaces/IStorageProvider.js";
import {
  EvaluateSubmissionDTO,
  SubmissionItemDTO,
} from "../dtos/assignmentDto.js";
import { IAssignmentRepository } from "../interfaces/IAssignmentRepository.js";
import {
  cleanupAttachmentKeys,
  uploadAttachmentBatch,
} from "../utils/attachmentStorage.js";

export default class EvaluateSubmission {
  constructor(
    private readonly assignmentRepo: Pick<
      IAssignmentRepository,
      "getSubmissionEvaluationTarget" | "evaluateSubmission"
    >,
    private readonly storageProvider: IStorageProvider,
  ) {}

  execute = async (data: EvaluateSubmissionDTO): Promise<SubmissionItemDTO> => {
    const target = await this.assignmentRepo.getSubmissionEvaluationTarget(
      data.submissionId,
    );

    if (!target) {
      throw new AppError("Submission not found", 404);
    }

    if (target.teacherId !== data.teacherId) {
      throw new AppError("Forbidden", 403);
    }

    if (target.status === "IN_PROGRESS") {
      throw new AppError(
        "Cannot evaluate a submission that has not been submitted",
        400,
      );
    }

    const removeSet = new Set(data.attachmentsToRemove ?? []);
    const staleKeys = target.existingAttachments
      .filter((attachment) => removeSet.has(attachment.id))
      .map((attachment) => attachment.fileKey);

    const remainingAttachments = target.existingAttachments.filter(
      (attachment) => !removeSet.has(attachment.id),
    );
    const maxSequence = remainingAttachments.reduce(
      (max, attachment) => Math.max(max, attachment.sequence),
      -1,
    );

    const attachmentInputs = await uploadAttachmentBatch(
      this.storageProvider,
      data.attachments ?? [],
      `schools/${target.schoolId}/evaluations/${target.assignmentId}`,
      maxSequence + 1,
    );

    try {
      const updated = await this.assignmentRepo.evaluateSubmission({
        submissionId: data.submissionId,
        evaluatedBy: data.teacherId,
        marksObtained: data.marksObtained,
        feedback: data.feedback ?? null,
        publishedAt: data.publish === false ? null : new Date(),
        attachments: attachmentInputs,
        attachmentsToRemove: data.attachmentsToRemove,
      });

      await cleanupAttachmentKeys(this.storageProvider, staleKeys);

      return updated;
    } catch (error) {
      await cleanupAttachmentKeys(
        this.storageProvider,
        attachmentInputs.map((item) => item.fileKey),
      );
      throw error;
    }
  };
}
