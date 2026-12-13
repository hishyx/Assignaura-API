import {
  GetTeachingAssignmentsDTO,
  TeachingAssignmentItemDTO,
} from "../dtos/teachingAssignmentDto.js";
import { ITeachingAssignmentRepository } from "../interfaces/ITeachingAssignmentRepository.js";

export default class GetTeachingAssignments {
  constructor(
    private readonly teachingAssignmentRepo: Pick<
      ITeachingAssignmentRepository,
      "getTeachingAssignments"
    >,
  ) {}

  execute = async (
    filter: GetTeachingAssignmentsDTO,
  ): Promise<TeachingAssignmentItemDTO[]> => {
    return this.teachingAssignmentRepo.getTeachingAssignments(filter);
  };
}
