import { TimeTableTemplateDTO } from "../dtos/timetableDto.js";
import { ITimetableRepository } from "../interfaces/ITimetableRepository.js";

export default class GetTimeTableTemplates {
  constructor(
    private readonly timetableRepo: Pick<ITimetableRepository, "getTemplates">,
  ) {}

  execute = async (schoolId: string): Promise<TimeTableTemplateDTO[]> => {
    return this.timetableRepo.getTemplates(schoolId);
  };
}
