import AppError from "../../../../shared/application/AppError.js";
import { SubjectListItemDTO } from "../dtos/subjectDto.js";
import { ISubjectRepository } from "../interfaces/ISubjectRepository.js";

export default class DeleteSubject {
  constructor(
    private readonly subjectRepo: Pick<
      ISubjectRepository,
      "getSubjectById" | "softDeleteSubject"
    >,
  ) {}

  execute = async (
    subjectId: string,
    schoolId: string,
  ): Promise<SubjectListItemDTO> => {
    const existing = await this.subjectRepo.getSubjectById(subjectId);

    if (!existing) {
      throw new AppError("Subject not found", 404);
    }

    if (existing.schoolId !== schoolId) {
      throw new AppError("Forbidden", 403);
    }

    return this.subjectRepo.softDeleteSubject(subjectId);
  };
}
