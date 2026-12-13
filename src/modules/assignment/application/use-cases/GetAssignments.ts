import {
  AssignmentListItemDTO,
  GetAssignmentsDTO,
} from "../dtos/assignmentDto.js";
import { IAssignmentRepository } from "../interfaces/IAssignmentRepository.js";

export default class GetAssignments {
  constructor(
    private readonly assignmentRepo: Pick<
      IAssignmentRepository,
      "getAssignments"
    >,
  ) {}

  execute = async (
    filter: GetAssignmentsDTO,
  ): Promise<AssignmentListItemDTO[]> => {
    return this.assignmentRepo.getAssignments(filter);
  };
}
