import { DayOfWeek } from "../dtos/timetableDto.js";
import { ITimetableRepository } from "../interfaces/ITimetableRepository.js";

export default class GetSchoolOffDays {
  constructor(
    private readonly timetableRepo: Pick<
      ITimetableRepository,
      "getSchoolOffDays"
    >,
  ) {}

  execute = async (schoolId: string): Promise<{ offDays: DayOfWeek[] }> => {
    const offDays = await this.timetableRepo.getSchoolOffDays(schoolId);
    return { offDays };
  };
}
