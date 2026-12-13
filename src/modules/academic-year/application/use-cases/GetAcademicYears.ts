import {
  AcademicYearListItemDTO,
  GetAcademicYearsDTO,
} from "../dtos/academicYearDto.js";
import { IAcademicYearRepository } from "../interfaces/IAcademicYearRepository.js";

export default class GetAcademicYears {
  constructor(private readonly academicYearRepo: IAcademicYearRepository) {}

  execute = async (
    requestData: GetAcademicYearsDTO,
  ): Promise<AcademicYearListItemDTO[]> => {
    return this.academicYearRepo.getAcademicYears(requestData);
  };
}
