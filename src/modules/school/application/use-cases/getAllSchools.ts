import { SchoolDTO } from "../../domain/entities/School.js";
import { ISchoolRepository } from "../interfaces/ISchoolRepository.js";

export class GetAllSchools {
  constructor(private schoolRepo: ISchoolRepository) {}

  execute = async (): Promise<SchoolDTO[]> => {
    const schools = await this.schoolRepo.getSchools();
    return schools.map((school) => school.toDTO());
  };
}
