import { School } from "../../domain/entities/School.js";
import { addSchoolDTO, newSchoolResultDTO } from "../dtos/creationDTOs.js";

export interface ISchoolRepository {
  addSchool(schoolData: addSchoolDTO): Promise<newSchoolResultDTO>;

  schoolCodeIsAvailable(code: string): Promise<boolean>;
}
