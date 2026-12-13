import AppError from "../../../../shared/application/AppError.js";
import {
  AcademicYearListItemDTO,
  EditAcademicYearDTO,
} from "../dtos/academicYearDto.js";
import { IAcademicYearRepository } from "../interfaces/IAcademicYearRepository.js";

export default class EditAcademicYear {
  constructor(
    private readonly academicYearRepo: Pick<
      IAcademicYearRepository,
      "getAcademicYearById" | "academicYearExists" | "editAcademicYear"
    >,
  ) {}

  execute = async (
    academicYearId: string,
    data: EditAcademicYearDTO,
    schoolId: string,
  ): Promise<AcademicYearListItemDTO> => {
    const existing =
      await this.academicYearRepo.getAcademicYearById(academicYearId);

    if (!existing) {
      throw new AppError("Academic year not found", 404);
    }

    if (existing.schoolId !== schoolId) {
      throw new AppError("Forbidden", 403);
    }

    const nextStartDate = data.startDate ?? existing.startDate;
    const nextEndDate = data.endDate ?? existing.endDate;

    if (nextEndDate <= nextStartDate) {
      throw new AppError("endDate must be after startDate", 400);
    }

    if (data.name !== undefined) {
      const duplicate = await this.academicYearRepo.academicYearExists(
        existing.schoolId,
        data.name,
        existing.id,
      );

      if (duplicate) {
        throw new AppError(
          "Academic year already exists for this school",
          409,
        );
      }
    }

    return this.academicYearRepo.editAcademicYear(
      academicYearId,
      existing.schoolId,
      data,
    );
  };
}
