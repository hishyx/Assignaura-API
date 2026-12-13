import { School } from "../../domain/entities/School.js";
import {
  addSchoolDTO,
  SchoolRepositoryResultDTO,
} from "../dtos/creationDTOs.js";
import {
  EditSchoolDataDTO,
  SchoolRequestDTO,
  SchoolWithUsersDTO,
} from "../dtos/schoolDTOs.js";

export interface ISchoolRepository {
  addSchool(schoolData: addSchoolDTO): Promise<SchoolRepositoryResultDTO>;

  editSchool(
    schoolId: string,
    schoolData: EditSchoolDataDTO,
  ): Promise<SchoolWithUsersDTO | null>;

  getSchool(id: string): Promise<SchoolWithUsersDTO | null>;

  getSchools(): Promise<School[]>;

  getSchoolCount(): Promise<{
    total: number;
    active: number;
    inactive: number;
  }>;

  schoolCodeIsAvailable(code: string): Promise<boolean>;

  createSchoolRequest(email: string): Promise<SchoolRequestDTO>;

  getSchoolRequests(): Promise<SchoolRequestDTO[]>;
}
