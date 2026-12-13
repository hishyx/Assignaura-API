import AppError from "../../../../shared/application/AppError.js";
import { StudentAssignmentDetailDTO } from "../dtos/assignmentDto.js";
import { IAssignmentRepository } from "../interfaces/IAssignmentRepository.js";

export default class GetStudentAssignmentById {
  constructor(
    private readonly assignmentRepo: Pick<
      IAssignmentRepository,
      "getStudentAssignmentById" | "isStudentEnrolledInClassroom"
    >,
  ) {}

  execute = async (
    assignmentId: string,
    studentId: string,
  ): Promise<StudentAssignmentDetailDTO> => {
    const assignment = await this.assignmentRepo.getStudentAssignmentById(
      assignmentId,
      studentId,
    );

    if (!assignment || assignment.status !== "PUBLISHED") {
      throw new AppError("Assignment not found", 404);
    }

    const isEnrolled = await this.assignmentRepo.isStudentEnrolledInClassroom(
      studentId,
      assignment.classroomId,
    );

    if (!isEnrolled) {
      throw new AppError("Forbidden", 403);
    }

    return assignment;
  };
}
