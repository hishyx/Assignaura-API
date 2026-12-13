import { GetSubjectsDTO, SubjectListItemDTO } from "../dtos/subjectDto.js";
import { ISubjectRepository } from "../interfaces/ISubjectRepository.js";

export default class GetSubjects {
  constructor(private readonly subjectRepo: ISubjectRepository) {}

  execute = async (
    requestData: GetSubjectsDTO,
  ): Promise<SubjectListItemDTO[]> => {
    return this.subjectRepo.getSubjects(requestData);
  };
}
