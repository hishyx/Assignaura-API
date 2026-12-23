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
import { EditPortionInputDTO, PortionDTO } from "../dtos/portionDto.js";
import { IPortionRepository } from "../interfaces/IPortionRepository.js";
import { withSignedPortionAttachmentUrls } from "../utils/portionAttachments.js";

export default class EditPortion {
  constructor(
    private readonly portionRepo: Pick<
      IPortionRepository,
      | "getPortionById"
      | "getTimetableEntryTeachingAssignmentId"
      | "portionExistsForEntryAndDate"
      | "editPortion"
    >,
    private readonly storageProvider: IStorageProvider,
  ) {}

  execute = async (
    portionId: string,
    data: EditPortionInputDTO,
    teacherId: string,
  ): Promise<PortionDTO> => {
    const existing = await this.portionRepo.getPortionById(portionId);

    if (!existing) {
      throw new AppError("Portion not found", 404);
    }

    if (
      existing.createdBy !== teacherId &&
      existing.teachingAssignment.teacherId !== teacherId
    ) {
      throw new AppError("Forbidden", 403);
    }

    let nextDate: Date | undefined;
    if (data.date !== undefined) {
      if (data.date > getLocalTodayDateString()) {
        throw new AppError("Portion date cannot be in the future", 400);
      }
      nextDate = toUtcDateOnly(data.date);
    }

    if (data.timetableEntryId) {
      const entryTeachingAssignmentId =
        await this.portionRepo.getTimetableEntryTeachingAssignmentId(
          data.timetableEntryId,
        );

      if (!entryTeachingAssignmentId) {
        throw new AppError("Timetable entry not found", 404);
      }

      if (entryTeachingAssignmentId !== existing.teachingAssignmentId) {
        throw new AppError(
          "Timetable entry does not match this portion's teaching assignment",
          400,
        );
      }
    }

    const effectiveEntryId =
      data.timetableEntryId !== undefined
        ? data.timetableEntryId
        : existing.timetableEntryId;
    const effectiveDate = nextDate ?? toUtcDateOnly(existing.date);

    if (effectiveEntryId) {
      const duplicate = await this.portionRepo.portionExistsForEntryAndDate(
        effectiveEntryId,
        effectiveDate,
        existing.id,
      );

      if (duplicate) {
        throw new AppError(
          "A portion is already logged for this period on this date",
          409,
        );
      }
    }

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
      `schools/${existing.teachingAssignment.schoolId}/portions`,
      maxSequence + 1,
    );

    try {
      const updated = await this.portionRepo.editPortion(portionId, {
        title: data.title,
        description: data.description,
        date: nextDate,
        timetableEntryId: data.timetableEntryId,
        attachments: attachmentInputs,
        attachmentsToRemove: data.attachmentsToRemove,
      });

      await cleanupAttachmentKeys(this.storageProvider, staleKeys);

      return withSignedPortionAttachmentUrls(this.storageProvider, updated);
    } catch (error) {
      await cleanupAttachmentKeys(
        this.storageProvider,
        attachmentInputs.map((item) => item.fileKey),
      );
      throw error;
    }
  };
}
