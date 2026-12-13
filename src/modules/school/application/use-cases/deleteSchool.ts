import AppError from "../../../../shared/application/AppError.js";
import { School } from "../../domain/entities/School.js";
import { ISchoolRepository } from "../interfaces/ISchoolRepository.js";

export class DeleteSchool {
  constructor(
    private readonly schoolRepo: Pick<
      ISchoolRepository,
      "getSchool" | "editSchool"
    >,
  ) {}

  execute = async (schoolId: string): Promise<School> => {
    const existing = await this.schoolRepo.getSchool(schoolId);
    if (!existing) {
      throw new AppError("School not found", 404);
    }

    const updated = await this.schoolRepo.editSchool(schoolId, {
      isActive: false,
    });
    if (!updated) {
      throw new AppError("School not found", 404);
    }

    return updated.school;
  };
}
