import AppError from "../../../../shared/application/AppError.js";
import { IStorageProvider } from "../../../../shared/application/interfaces/IStorageProvider.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { IAssignmentRepository } from "../interfaces/IAssignmentRepository.js";

export interface SubmissionAttachmentUrlRequester {
  userId: string;
  role: UserRoles;
}

export default class GetSubmissionAttachmentUrl {
  constructor(
    private readonly assignmentRepo: Pick<
      IAssignmentRepository,
      "getSubmissionAttachmentAccessInfo"
    >,
    private readonly storageProvider: IStorageProvider,
  ) {}

  execute = async (
    assignmentId: string,
    submissionId: string,
    attachmentId: string,
    requester: SubmissionAttachmentUrlRequester,
  ): Promise<{ url: string }> => {
    const info = await this.assignmentRepo.getSubmissionAttachmentAccessInfo(
      assignmentId,
      submissionId,
      attachmentId,
    );

    if (!info) {
      throw new AppError("Attachment not found", 404);
    }

    const isAllowed =
      (requester.role === UserRoles.TEACHER &&
        info.teacherId === requester.userId) ||
      (requester.role === UserRoles.STUDENT &&
        info.studentId === requester.userId);

    if (!isAllowed) {
      throw new AppError("Forbidden", 403);
    }

    const url = await this.storageProvider.getSignedUrl(info.fileKey);
    return { url };
  };
}
