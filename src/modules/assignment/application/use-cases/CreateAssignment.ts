import AppError from "../../../../shared/application/AppError.js";
import { IStorageProvider } from "../../../../shared/application/interfaces/IStorageProvider.js";
import {
  AssignmentDetailDTO,
  CreateAssignmentDTO,
} from "../dtos/assignmentDto.js";
import { IAssignmentRepository } from "../interfaces/IAssignmentRepository.js";
import {
  cleanupAttachmentKeys,
  uploadAttachmentBatch,
} from "../utils/attachmentStorage.js";

export default class CreateAssignment {
  constructor(
    private readonly assignmentRepo: Pick<
      IAssignmentRepository,
      "getTeacherTeachingAssignmentScope" | "createAssignment"
    >,
    private readonly storageProvider: IStorageProvider,
  ) {}

  execute = async (data: CreateAssignmentDTO): Promise<AssignmentDetailDTO> => {
    const scope = await this.assignmentRepo.getTeacherTeachingAssignmentScope(
      data.teachingAssignmentId,
      data.teacherId,
    );

    if (!scope) {
      throw new AppError("Teaching assignment not found or forbidden", 403);
    }

    const status = data.status ?? "DRAFT";

    if (status === "PUBLISHED" && !data.dueAt) {
      throw new AppError("dueAt is required before publishing", 400);
    }

    const attachmentInputs = await uploadAttachmentBatch(
      this.storageProvider,
      data.attachments ?? [],
      `schools/${scope.schoolId}/assignments`,
    );

    try {
      return await this.assignmentRepo.createAssignment({
        teachingAssignmentId: data.teachingAssignmentId,
        createdBy: data.teacherId,
        title: data.title,
        description: data.description ?? null,
        dueAt: data.dueAt ?? null,
        allowLateSubmissions: data.allowLateSubmissions ?? false,
        status,
        publishedAt: status === "PUBLISHED" ? new Date() : null,
        attachments: attachmentInputs,
      });
    } catch (error) {
      await cleanupAttachmentKeys(
        this.storageProvider,
        attachmentInputs.map((item) => item.fileKey),
      );
      throw error;
    }
  };
}
