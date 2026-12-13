import AppError from "../../../../shared/application/AppError.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { SchoolDTO } from "../../domain/entities/School.js";
import { SchoolUserDTO } from "../dtos/schoolDTOs.js";
import { ISchoolRepository } from "../interfaces/ISchoolRepository.js";

export interface GetSchoolInfoResultDTO {
  school: SchoolDTO;
  admins: SchoolUserDTO[];
}

export class GetSchoolInfo {
  constructor(private schoolRepo: ISchoolRepository) {}

  execute = async (
    id: string,
    userId: string,
    role: UserRoles,
  ): Promise<GetSchoolInfoResultDTO> => {
    const result = await this.schoolRepo.getSchool(id);

    if (!result) {
      throw new AppError("School not found", 404);
    }

    if (role !== UserRoles.PLATFORM_ADMIN) {
      const user = result.users.find((item) => item.id === userId);

      if (!user || !user.isActive) {
        throw new AppError("Unauthorized", 403);
      }
    }

    const admins = result.users.filter(
      (item) => item.role === UserRoles.SCHOOL_ADMIN && item.isActive,
    );

    return {
      school: result.school.toDTO(),
      admins,
    };
  };
}
