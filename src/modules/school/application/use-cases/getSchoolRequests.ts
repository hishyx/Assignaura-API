import { SchoolRequestDTO } from "../dtos/schoolDTOs.js";
import { ISchoolRepository } from "../interfaces/ISchoolRepository.js";

export class GetSchoolRequests {
  constructor(
    private readonly schoolRepo: Pick<ISchoolRepository, "getSchoolRequests">,
  ) {}

  execute = async (): Promise<SchoolRequestDTO[]> => {
    return this.schoolRepo.getSchoolRequests();
  };
}
