import AppError from "../../../../shared/application/AppError.js";
import {
  CreateTimeTableTemplateDTO,
  TimeTableTemplateDTO,
} from "../dtos/timetableDto.js";
import { ITimetableRepository } from "../interfaces/ITimetableRepository.js";
import { validateTimeTableSlots } from "../utils/slotValidation.js";

export default class CreateTimeTableTemplate {
  constructor(
    private readonly timetableRepo: Pick<
      ITimetableRepository,
      "templateExists" | "createTemplate"
    >,
  ) {}

  execute = async (
    data: CreateTimeTableTemplateDTO,
  ): Promise<TimeTableTemplateDTO> => {
    const exists = await this.timetableRepo.templateExists(data.schoolId);

    if (exists) {
      throw new AppError(
        "A timetable template already exists for this school",
        409,
      );
    }

    validateTimeTableSlots(data.slots);

    return this.timetableRepo.createTemplate(data);
  };
}
