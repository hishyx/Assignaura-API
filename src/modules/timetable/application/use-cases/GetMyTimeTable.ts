import { DayOfWeek, TimeTableEntryDTO } from "../dtos/timetableDto.js";
import { ITimetableRepository } from "../interfaces/ITimetableRepository.js";

export default class GetMyTimeTable {
  constructor(
    private readonly timetableRepo: Pick<
      ITimetableRepository,
      "getTeacherEntries"
    >,
  ) {}

  execute = async (
    teacherId: string,
    schoolId: string,
    dayOfTheWeek?: DayOfWeek,
  ): Promise<TimeTableEntryDTO[]> => {
    return this.timetableRepo.getTeacherEntries(
      teacherId,
      schoolId,
      dayOfTheWeek,
    );
  };
}
