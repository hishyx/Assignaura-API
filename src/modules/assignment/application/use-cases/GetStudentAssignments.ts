import { StudentAssignmentListItemDTO } from "../dtos/assignmentDto.js";
import { IAssignmentRepository } from "../interfaces/IAssignmentRepository.js";

export default class GetStudentAssignments {
  constructor(
    private readonly assignmentRepo: Pick<
      IAssignmentRepository,
      "getStudentAssignments"
    >,
  ) {}

  execute = async (
    studentId: string,
  ): Promise<StudentAssignmentListItemDTO[]> => {
    return this.assignmentRepo.getStudentAssignments(studentId);
  };
}
