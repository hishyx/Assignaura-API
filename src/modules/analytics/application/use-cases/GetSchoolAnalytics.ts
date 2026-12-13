import { IClassroomRepository } from "../../../classroom/application/interfaces/IClassroomRepository.js";
import { IUserRepository } from "../../../identity/application/interfaces/IUserRepository.js";
import { SchoolAnalyticsResultDTO } from "../dtos/analyticsDto.js";

export class GetSchoolAnalytics {
  constructor(
    private readonly userRepo: Pick<IUserRepository, "getUserCountsByRole">,
    private readonly classroomRepo: Pick<
      IClassroomRepository,
      "getSchoolClassroomStats"
    >,
  ) {}

  execute = async (schoolId: string): Promise<SchoolAnalyticsResultDTO> => {
    const [users, classroomStats] = await Promise.all([
      this.userRepo.getUserCountsByRole(schoolId),
      this.classroomRepo.getSchoolClassroomStats(schoolId),
    ]);

    return {
      users,
      classrooms: classroomStats.classrooms,
      currentAcademicYear: classroomStats.currentAcademicYear,
    };
  };
}
