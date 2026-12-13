import {
  AcademicYearListItemDTO,
  CreateAcademicYearDTO,
  EditAcademicYearDTO,
  GetAcademicYearsDTO,
} from "../dtos/academicYearDto.js";

export interface IAcademicYearRepository {
  getAcademicYears(
    filter: GetAcademicYearsDTO,
  ): Promise<AcademicYearListItemDTO[]>;
  getAcademicYearById(id: string): Promise<AcademicYearListItemDTO | null>;
  academicYearExists(
    schoolId: string,
    name: string,
    excludeId?: string,
  ): Promise<boolean>;
  createAcademicYear(
    data: CreateAcademicYearDTO,
  ): Promise<AcademicYearListItemDTO>;
  editAcademicYear(
    id: string,
    schoolId: string,
    data: EditAcademicYearDTO,
  ): Promise<AcademicYearListItemDTO>;
}
