import AppError from "../../../../shared/application/AppError.js";
import { CreateSubjectDTO, SubjectListItemDTO } from "../dtos/subjectDto.js";
import { ISubjectRepository } from "../interfaces/ISubjectRepository.js";

export default class CreateSubject {
  constructor(
    private readonly subjectRepo: Pick<
      ISubjectRepository,
      "subjectExists" | "createSubject"
    >,
  ) {}

  execute = async (data: CreateSubjectDTO): Promise<SubjectListItemDTO> => {
    const exists = await this.subjectRepo.subjectExists(
      data.schoolId,
      data.name,
    );

    if (exists) {
      throw new AppError("Subject already exists in this school", 409);
    }

    return this.subjectRepo.createSubject(data);
  };
}
