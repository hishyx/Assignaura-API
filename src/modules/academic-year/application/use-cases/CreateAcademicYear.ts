import AppError from "../../../../shared/application/AppError.js";
import {
  AcademicYearListItemDTO,
  CreateAcademicYearDTO,
} from "../dtos/academicYearDto.js";
import { IAcademicYearRepository } from "../interfaces/IAcademicYearRepository.js";

export default class CreateAcademicYear {
  constructor(
    private readonly academicYearRepo: Pick<
      IAcademicYearRepository,
      "academicYearExists" | "createAcademicYear"
    >,
  ) {}

  execute = async (
    data: CreateAcademicYearDTO,
  ): Promise<AcademicYearListItemDTO> => {
    const exists = await this.academicYearRepo.academicYearExists(
      data.schoolId,
      data.name,
    );

    if (exists) {
      throw new AppError("Academic year already exists for this school", 409);
    }

    return this.academicYearRepo.createAcademicYear(data);
  };
}
