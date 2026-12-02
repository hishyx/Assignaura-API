import prisma from "../../../../shared/infrastructure/database/postgresConfig.js";
import { ISchoolRepository } from "../../application/interfaces/ISchoolRepository.js";
import { School } from "../../domain/entities/School.js";
import schoolToDomain from "../mappers/schoolToDomain.js";
import {
  addSchoolDTO,
  newSchoolResultDTO,
} from "../../application/dtos/creationDTOs.js";

export default class SchoolRepository implements ISchoolRepository {
  async addSchool(schoolData: addSchoolDTO): Promise<newSchoolResultDTO> {
    const school = await prisma.school.create({
      data: {
        name: schoolData.name,
        schoolCode: schoolData.schoolCode,
        logo: schoolData.logo,
        banner: schoolData.banner,

        users: {
          create: {
            name: schoolData.admin.name,
            email: schoolData.admin.email,
            passwordHash: schoolData.admin.password,
            role: "SCHOOL_ADMIN",
          },
        },
      },
    });

    return {
      school: schoolToDomain(school),
      admin: {
        name: schoolData.admin.name,
        email: schoolData.admin.email,
      },
    };
  }

  async schoolCodeIsAvailable(code: string): Promise<boolean> {
    const school = await prisma.school.findFirst({
      where: { schoolCode: code },
      select: { id: true }, // 👈 only fetch id — faster, less data
    });

    return !school;
  }
}
