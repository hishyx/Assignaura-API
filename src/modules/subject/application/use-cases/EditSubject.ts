import AppError from "../../../../shared/application/AppError.js";
import { EditSubjectDTO, SubjectListItemDTO } from "../dtos/subjectDto.js";
import { ISubjectRepository } from "../interfaces/ISubjectRepository.js";

export default class EditSubject {
  constructor(
    private readonly subjectRepo: Pick<
      ISubjectRepository,
      "getSubjectById" | "subjectExists" | "editSubject"
    >,
  ) {}

  execute = async (
    subjectId: string,
    data: EditSubjectDTO,
    schoolId: string,
  ): Promise<SubjectListItemDTO> => {
    const existing = await this.subjectRepo.getSubjectById(subjectId);

    if (!existing) {
      throw new AppError("Subject not found", 404);
    }

    if (existing.schoolId !== schoolId) {
      throw new AppError("Forbidden", 403);
    }

    if (data.name !== undefined) {
      const duplicate = await this.subjectRepo.subjectExists(
        existing.schoolId,
        data.name,
        existing.id,
      );

      if (duplicate) {
        throw new AppError("Subject already exists in this school", 409);
      }
    }

    return this.subjectRepo.editSubject(subjectId, data);
  };
}
