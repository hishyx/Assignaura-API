import AppError from "../../../../shared/application/AppError.js";
import { IStorageProvider } from "../../../../shared/application/interfaces/IStorageProvider.js";
import {
  cleanupAttachmentKeys,
  uploadAttachmentBatch,
} from "../../../../shared/application/utils/attachmentStorage.js";
import {
  getLocalTodayDateString,
  toUtcDateOnly,
} from "../../../attendance/application/utils/attendanceDate.js";
import { CreatePortionInputDTO, PortionDTO } from "../dtos/portionDto.js";
import { IPortionRepository } from "../interfaces/IPortionRepository.js";
import { withSignedPortionAttachmentUrls } from "../utils/portionAttachments.js";

export default class CreatePortion {
  constructor(
    private readonly portionRepo: Pick<
      IPortionRepository,
      | "getTeacherTeachingAssignmentScope"
      | "getTimetableEntryTeachingAssignmentId"
      | "portionExistsForEntryAndDate"
      | "createPortion"
    >,
    private readonly storageProvider: IStorageProvider,
  ) {}

  execute = async (data: CreatePortionInputDTO): Promise<PortionDTO> => {
    const scope = await this.portionRepo.getTeacherTeachingAssignmentScope(
      data.teachingAssignmentId,
      data.teacherId,
      data.schoolId,
    );

    if (!scope) {
      throw new AppError("Teaching assignment not found or forbidden", 403);
    }

    const resolvedDateStr = data.date ?? getLocalTodayDateString();
    if (resolvedDateStr > getLocalTodayDateString()) {
      throw new AppError("Portion date cannot be in the future", 400);
    }

    const date = toUtcDateOnly(resolvedDateStr);

    if (data.timetableEntryId) {
      const entryTeachingAssignmentId =
        await this.portionRepo.getTimetableEntryTeachingAssignmentId(
          data.timetableEntryId,
        );

      if (!entryTeachingAssignmentId) {
        throw new AppError("Timetable entry not found", 404);
      }

      if (entryTeachingAssignmentId !== data.teachingAssignmentId) {
        throw new AppError(
          "Timetable entry does not match this teaching assignment",
          400,
        );
      }

      const duplicate = await this.portionRepo.portionExistsForEntryAndDate(
        data.timetableEntryId,
        date,
      );

      if (duplicate) {
        throw new AppError(
          "A portion is already logged for this period on this date",
          409,
        );
      }
    }

    const attachmentInputs = await uploadAttachmentBatch(
      this.storageProvider,
      data.attachments ?? [],
      `schools/${scope.schoolId}/portions`,
    );

    try {
      const created = await this.portionRepo.createPortion({
        teachingAssignmentId: data.teachingAssignmentId,
        timetableEntryId: data.timetableEntryId ?? null,
        createdBy: data.teacherId,
        date,
        title: data.title ?? null,
        description: data.description,
        attachments: attachmentInputs,
      });

      return withSignedPortionAttachmentUrls(this.storageProvider, created);
    } catch (error) {
      await cleanupAttachmentKeys(
        this.storageProvider,
        attachmentInputs.map((item) => item.fileKey),
      );
      throw error;
    }
  };
}
