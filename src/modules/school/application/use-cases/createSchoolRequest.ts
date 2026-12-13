import { SchoolRequestDTO } from "../dtos/schoolDTOs.js";
import { ISchoolRepository } from "../interfaces/ISchoolRepository.js";

export class CreateSchoolRequest {
  constructor(
    private readonly schoolRepo: Pick<ISchoolRepository, "createSchoolRequest">,
  ) {}

  execute = async (email: string): Promise<SchoolRequestDTO> => {
    return this.schoolRepo.createSchoolRequest(email);
  };
}
