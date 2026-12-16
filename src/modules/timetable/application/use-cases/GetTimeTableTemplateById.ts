import AppError from "../../../../shared/application/AppError.js";
import { TimeTableTemplateDTO } from "../dtos/timetableDto.js";
import { ITimetableRepository } from "../interfaces/ITimetableRepository.js";

export default class GetTimeTableTemplateById {
  constructor(
    private readonly timetableRepo: Pick<
      ITimetableRepository,
      "getTemplateById"
    >,
  ) {}

  execute = async (
    templateId: string,
    schoolId: string,
  ): Promise<TimeTableTemplateDTO> => {
    const template = await this.timetableRepo.getTemplateById(templateId);

    if (!template) {
      throw new AppError("Timetable template not found", 404);
    }

    if (template.schoolId !== schoolId) {
      throw new AppError("Forbidden", 403);
    }

    return template;
  };
}
