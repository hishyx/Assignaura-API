import AppError from "../../../../shared/application/AppError.js";
import { IStorageProvider } from "../../../../shared/application/interfaces/IStorageProvider.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { IAssignmentRepository } from "../interfaces/IAssignmentRepository.js";

export interface AttachmentUrlRequester {
  userId: string;
  role: UserRoles;
}

export default class GetAssignmentAttachmentUrl {
  constructor(
    private readonly assignmentRepo: Pick<
      IAssignmentRepository,
      "getAttachmentAccessInfo" | "isStudentEnrolledInClassroom"
    >,
    private readonly storageProvider: IStorageProvider,
  ) {}

  execute = async (
    assignmentId: string,
    attachmentId: string,
    requester: AttachmentUrlRequester,
  ): Promise<{ url: string }> => {
    const info = await this.assignmentRepo.getAttachmentAccessInfo(
      assignmentId,
      attachmentId,
    );

    if (!info) {
      throw new AppError("Attachment not found", 404);
    }

    if (requester.role === UserRoles.TEACHER) {
      if (info.teacherId !== requester.userId) {
        throw new AppError("Forbidden", 403);
      }
    } else if (requester.role === UserRoles.STUDENT) {
      if (info.assignmentStatus !== "PUBLISHED") {
        throw new AppError("Attachment not found", 404);
      }

      const isEnrolled = await this.assignmentRepo.isStudentEnrolledInClassroom(
        requester.userId,
        info.classroomId,
      );

      if (!isEnrolled) {
        throw new AppError("Forbidden", 403);
      }
    } else {
      throw new AppError("Forbidden", 403);
    }

    const url = await this.storageProvider.getSignedUrl(info.fileKey);
    return { url };
  };
}
