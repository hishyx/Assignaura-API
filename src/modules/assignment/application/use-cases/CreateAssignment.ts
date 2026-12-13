import AppError from "../../../../shared/application/AppError.js";
import {
  AssignmentDetailDTO,
  CreateAssignmentDTO,
} from "../dtos/assignmentDto.js";
import { IAssignmentRepository } from "../interfaces/IAssignmentRepository.js";

export default class CreateAssignment {
  constructor(
    private readonly assignmentRepo: Pick<
      IAssignmentRepository,
      "isTeacherTeachingAssignment" | "createAssignment"
    >,
  ) {}

  execute = async (data: CreateAssignmentDTO): Promise<AssignmentDetailDTO> => {
    const isOwner = await this.assignmentRepo.isTeacherTeachingAssignment(
      data.teachingAssignmentId,
      data.teacherId,
    );

    if (!isOwner) {
      throw new AppError("Teaching assignment not found or forbidden", 403);
    }

    const status = data.status ?? "DRAFT";

    if (status === "PUBLISHED" && !data.dueAt) {
      throw new AppError("dueAt is required before publishing", 400);
    }

    return this.assignmentRepo.createAssignment({
      teachingAssignmentId: data.teachingAssignmentId,
      createdBy: data.teacherId,
      title: data.title,
      description: data.description ?? null,
      dueAt: data.dueAt ?? null,
      allowLateSubmissions: data.allowLateSubmissions ?? false,
      status,
      publishedAt: status === "PUBLISHED" ? new Date() : null,
    });
  };
}
