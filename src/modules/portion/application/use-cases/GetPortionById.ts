import AppError from "../../../../shared/application/AppError.js";
import { IStorageProvider } from "../../../../shared/application/interfaces/IStorageProvider.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { PortionDTO, PortionRequester } from "../dtos/portionDto.js";
import { IPortionRepository } from "../interfaces/IPortionRepository.js";
import { withSignedPortionAttachmentUrls } from "../utils/portionAttachments.js";

export default class GetPortionById {
  constructor(
    private readonly portionRepo: Pick<
      IPortionRepository,
      | "getPortionById"
      | "getClassroomAuthInfo"
      | "getStudentActiveClassroomIds"
    >,
    private readonly storageProvider: IStorageProvider,
  ) {}

  execute = async (
    portionId: string,
    requester: PortionRequester,
  ): Promise<PortionDTO> => {
    const portion = await this.portionRepo.getPortionById(portionId);

    if (!portion) {
      throw new AppError("Portion not found", 404);
    }

    if (portion.teachingAssignment.schoolId !== requester.schoolId) {
      throw new AppError("Forbidden", 403);
    }

    if (requester.role === UserRoles.TEACHER) {
      const isCreatorOrTeacher =
        portion.createdBy === requester.userId ||
        portion.teachingAssignment.teacherId === requester.userId;

      if (!isCreatorOrTeacher) {
        const classroom = await this.portionRepo.getClassroomAuthInfo(
          portion.teachingAssignment.classroom.id,
        );
        const isClassTeacher =
          classroom !== null &&
          classroom.schoolId === requester.schoolId &&
          classroom.classTeacherId === requester.userId;

        if (!isClassTeacher) {
          throw new AppError("Forbidden", 403);
        }
      }
    } else if (requester.role === UserRoles.STUDENT) {
      const activeClassroomIds =
        await this.portionRepo.getStudentActiveClassroomIds(
          requester.userId,
          requester.schoolId,
        );

      if (
        !activeClassroomIds.includes(portion.teachingAssignment.classroom.id)
      ) {
        throw new AppError("Forbidden", 403);
      }
    }

    return withSignedPortionAttachmentUrls(this.storageProvider, portion);
  };
}
