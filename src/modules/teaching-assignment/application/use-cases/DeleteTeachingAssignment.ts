import AppError from "../../../../shared/application/AppError.js";
import { TeachingAssignmentItemDTO } from "../dtos/teachingAssignmentDto.js";
import { ITeachingAssignmentRepository } from "../interfaces/ITeachingAssignmentRepository.js";

export default class DeleteTeachingAssignment {
  constructor(
    private readonly teachingAssignmentRepo: Pick<
      ITeachingAssignmentRepository,
      "getTeachingAssignmentById" | "deleteTeachingAssignment"
    >,
  ) {}

  execute = async (
    assignmentId: string,
    schoolId: string,
  ): Promise<TeachingAssignmentItemDTO> => {
    const existing =
      await this.teachingAssignmentRepo.getTeachingAssignmentById(assignmentId);

    if (!existing) {
      throw new AppError("Teaching assignment not found", 404);
    }

    if (existing.schoolId !== schoolId) {
      throw new AppError("Forbidden", 403);
    }

    return this.teachingAssignmentRepo.deleteTeachingAssignment(assignmentId);
  };
}
