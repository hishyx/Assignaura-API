import AppError from "../../../../shared/application/AppError.js";
import { AssignmentDetailDTO } from "../dtos/assignmentDto.js";
import { IAssignmentRepository } from "../interfaces/IAssignmentRepository.js";

export default class GetAssignmentById {
  constructor(
    private readonly assignmentRepo: Pick<
      IAssignmentRepository,
      "getAssignmentById"
    >,
  ) {}

  execute = async (
    assignmentId: string,
    teacherId: string,
  ): Promise<AssignmentDetailDTO> => {
    const assignment = await this.assignmentRepo.getAssignmentById(assignmentId);

    if (!assignment) {
      throw new AppError("Assignment not found", 404);
    }

    if (assignment.teachingAssignment.teacherId !== teacherId) {
      throw new AppError("Forbidden", 403);
    }

    return assignment;
  };
}
