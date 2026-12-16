import AppError from "../../../../shared/application/AppError.js";
import { TimeTableTemplateDTO } from "../dtos/timetableDto.js";
import { ITimetableRepository } from "../interfaces/ITimetableRepository.js";

export default class DeleteTimeTableTemplate {
  constructor(
    private readonly timetableRepo: Pick<
      ITimetableRepository,
      "getTemplateById" | "deleteTemplate"
    >,
  ) {}

  execute = async (
    templateId: string,
    schoolId: string,
  ): Promise<TimeTableTemplateDTO> => {
    const existing = await this.timetableRepo.getTemplateById(templateId);

    if (!existing) {
      throw new AppError("Timetable template not found", 404);
    }

    if (existing.schoolId !== schoolId) {
      throw new AppError("Forbidden", 403);
    }

    return this.timetableRepo.deleteTemplate(templateId);
  };
}
