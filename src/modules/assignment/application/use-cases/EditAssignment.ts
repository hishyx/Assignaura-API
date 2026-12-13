import AppError from "../../../../shared/application/AppError.js";
import {
  AssignmentDetailDTO,
  EditAssignmentDTO,
} from "../dtos/assignmentDto.js";
import { IAssignmentRepository } from "../interfaces/IAssignmentRepository.js";

export default class EditAssignment {
  constructor(
    private readonly assignmentRepo: Pick<
      IAssignmentRepository,
      "getAssignmentById" | "editAssignment"
    >,
  ) {}

  execute = async (
    assignmentId: string,
    data: EditAssignmentDTO,
    teacherId: string,
  ): Promise<AssignmentDetailDTO> => {
    const existing = await this.assignmentRepo.getAssignmentById(assignmentId);

    if (!existing) {
      throw new AppError("Assignment not found", 404);
    }

    if (existing.teachingAssignment.teacherId !== teacherId) {
      throw new AppError("Forbidden", 403);
    }

    const nextStatus = data.status ?? existing.status;
    const nextDueAt = data.dueAt !== undefined ? data.dueAt : existing.dueAt;

    if (nextStatus === "PUBLISHED" && !nextDueAt) {
      throw new AppError("dueAt is required before publishing", 400);
    }

    const publishedAt =
      data.status === "PUBLISHED" && !existing.publishedAt
        ? new Date()
        : undefined;

    return this.assignmentRepo.editAssignment(assignmentId, {
      ...data,
      ...(publishedAt !== undefined && { publishedAt }),
    });
  };
}
