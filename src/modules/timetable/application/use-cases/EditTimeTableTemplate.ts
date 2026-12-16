import AppError from "../../../../shared/application/AppError.js";
import {
  EditTimeTableTemplateDTO,
  TimeTableTemplateDTO,
} from "../dtos/timetableDto.js";
import { ITimetableRepository } from "../interfaces/ITimetableRepository.js";
import { validateTimeTableSlots } from "../utils/slotValidation.js";

export default class EditTimeTableTemplate {
  constructor(
    private readonly timetableRepo: Pick<
      ITimetableRepository,
      "getTemplateById" | "editTemplate"
    >,
  ) {}

  execute = async (
    templateId: string,
    data: EditTimeTableTemplateDTO,
    schoolId: string,
  ): Promise<TimeTableTemplateDTO> => {
    const existing = await this.timetableRepo.getTemplateById(templateId);

    if (!existing) {
      throw new AppError("Timetable template not found", 404);
    }

    if (existing.schoolId !== schoolId) {
      throw new AppError("Forbidden", 403);
    }

    if (data.slots !== undefined) {
      const slotIds = new Set<string>();
      for (const slot of data.slots) {
        if (slot.id) {
          if (slotIds.has(slot.id)) {
            throw new AppError("Duplicate slot IDs are not allowed", 400);
          }
          slotIds.add(slot.id);
        }
      }

      validateTimeTableSlots(data.slots);
    }

    return this.timetableRepo.editTemplate(templateId, data);
  };
}
