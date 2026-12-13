import { IAssignmentRepository } from "../../../assignment/application/interfaces/IAssignmentRepository.js";
import { StudentAnalyticsResultDTO } from "../dtos/analyticsDto.js";

export class GetStudentAnalytics {
  constructor(
    private readonly assignmentRepo: Pick<
      IAssignmentRepository,
      "getStudentAnalyticsStats"
    >,
  ) {}

  execute = async (studentId: string): Promise<StudentAnalyticsResultDTO> => {
    return this.assignmentRepo.getStudentAnalyticsStats(studentId);
  };
}
