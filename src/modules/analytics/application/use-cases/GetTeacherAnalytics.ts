import { ITeachingAssignmentRepository } from "../../../teaching-assignment/application/interfaces/ITeachingAssignmentRepository.js";
import { TeacherAnalyticsResultDTO } from "../dtos/analyticsDto.js";

export class GetTeacherAnalytics {
  constructor(
    private readonly teachingAssignmentRepo: Pick<
      ITeachingAssignmentRepository,
      "getTeacherAnalyticsStats"
    >,
  ) {}

  execute = async (
    teacherId: string,
    schoolId: string,
  ): Promise<TeacherAnalyticsResultDTO> => {
    return this.teachingAssignmentRepo.getTeacherAnalyticsStats(
      teacherId,
      schoolId,
    );
  };
}
