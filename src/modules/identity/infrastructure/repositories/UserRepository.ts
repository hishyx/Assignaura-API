import prisma from "../../../../shared/infrastructure/database/postgresConfig.js";
import { IUserRepository } from "../../application/interfaces/IUserRepository.js";
import { User } from "../../domain/entities/User.js";
import UserRoles from "../../domain/enums/UserRoles.js";
import userToDomain from "../mappers/userToDomain.js";

export default class UserRepository implements IUserRepository {
  getUserByEmail = async (
    email: string,
    role: UserRoles,
  ): Promise<User | null> => {
    const user = await prisma.user.findFirst({
      where: {
        email,
        role,
      },
    });

    return userToDomain(user);
  };

  getStudentByAdmissionNumberAndSchoolCode = async (
    admissionNumber: string,
    schoolCode: string,
  ): Promise<User | null> => {
    const user = await prisma.user.findFirst({
      where: {
        admissionNumber,
        role: UserRoles.STUDENT,
        school: {
          schoolCode,
        },
      },
    });

    return userToDomain(user);
  };
}
