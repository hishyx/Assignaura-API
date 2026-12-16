import AppError from "../../../../shared/application/AppError.js";
import { IStorageProvider } from "../../../../shared/application/interfaces/IStorageProvider.js";
import {
  AssignmentDetailDTO,
  EditAssignmentDTO,
} from "../dtos/assignmentDto.js";
import { IAssignmentRepository } from "../interfaces/IAssignmentRepository.js";
import {
  cleanupAttachmentKeys,
  uploadAttachmentBatch,
} from "../utils/attachmentStorage.js";

export default class EditAssignment {
  constructor(
    private readonly assignmentRepo: Pick<
      IAssignmentRepository,
      "getAssignmentById" | "editAssignment"
    >,
    private readonly storageProvider: IStorageProvider,
  ) {}

  execute = async (
    assignmentId: string,
    data: EditAssignmentDTO,
    teacherId: string,
  ): Promise<AssignmentDetailDTO> => {
    const existing = await this.assignmentRepo.getAssignmentById(assignmentId);

    if (!existing) {
      throw new AppError("Assignment not found", 404);
    }

    if (existing.teachingAssignment.teacherId !== teacherId) {
      throw new AppError("Forbidden", 403);
    }

    const nextStatus = data.status ?? existing.status;
    const nextDueAt = data.dueAt !== undefined ? data.dueAt : existing.dueAt;

    if (nextStatus === "PUBLISHED" && !nextDueAt) {
      throw new AppError("dueAt is required before publishing", 400);
    }

    const publishedAt =
      data.status === "PUBLISHED" && !existing.publishedAt
        ? new Date()
        : undefined;

    const removeSet = new Set(data.attachmentsToRemove ?? []);
    const staleKeys = existing.attachments
      .filter((attachment) => removeSet.has(attachment.id))
      .map((attachment) => attachment.fileKey);

    const remainingAttachments = existing.attachments.filter(
      (attachment) => !removeSet.has(attachment.id),
    );
    const maxSequence = remainingAttachments.reduce(
      (max, attachment) => Math.max(max, attachment.sequence),
      -1,
    );

    const attachmentInputs = await uploadAttachmentBatch(
      this.storageProvider,
      data.attachments ?? [],
      `schools/${existing.teachingAssignment.schoolId}/assignments`,
      maxSequence + 1,
    );

    try {
      const updated = await this.assignmentRepo.editAssignment(assignmentId, {
        title: data.title,
        description: data.description,
        dueAt: data.dueAt,
        allowLateSubmissions: data.allowLateSubmissions,
        status: data.status,
        ...(publishedAt !== undefined && { publishedAt }),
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
