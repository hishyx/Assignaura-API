import AppError from "../../../../shared/application/AppError.js";
import { SubmissionItemDTO } from "../dtos/assignmentDto.js";
import { IAssignmentRepository } from "../interfaces/IAssignmentRepository.js";

export default class GetAssignmentSubmissions {
  constructor(
    private readonly assignmentRepo: Pick<
      IAssignmentRepository,
      "getAssignmentById" | "getAssignmentSubmissions"
    >,
  ) {}

  execute = async (
    assignmentId: string,
    teacherId: string,
  ): Promise<SubmissionItemDTO[]> => {
    const assignment = await this.assignmentRepo.getAssignmentById(assignmentId);

    if (!assignment) {
      throw new AppError("Assignment not found", 404);
    }

    if (assignment.teachingAssignment.teacherId !== teacherId) {
      throw new AppError("Forbidden", 403);
    }

    return this.assignmentRepo.getAssignmentSubmissions(assignmentId);
  };
}
