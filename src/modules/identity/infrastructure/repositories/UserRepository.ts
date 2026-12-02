import prisma from "../../../../shared/infrastructure/database/postgresConfig.js";
import {
  AuthContextDTO,
  LoginUserResultRecordDTO,
} from "../../application/dtos/authDto.js";
import { BaseUserRecord } from "../../application/dtos/userDto.js";
import { IUserRepository } from "../../application/interfaces/IUserRepository.js";
import UserRoles from "../../domain/enums/UserRoles.js";
import userToDomain from "../mappers/userToDomain.js";

export default class UserRepository implements IUserRepository {
  getBaseUserById = async (id: string): Promise<BaseUserRecord | null> => {
    return prisma.user.findUnique({
      where: {
        id,
      },
      select: {
        name: true,
        email: true,
        isActive: true,
        school: {
          select: {
            name: true,
            schoolCode: true,
            logo: true,
          },
        },
      },
    });
  };

  getUserByEmail = async (
    email: string,
  ): Promise<LoginUserResultRecordDTO | null> => {
    const user = await prisma.user.findUnique({
      where: {
        email,
      },
      include: {
        school: {
          select: {
            isActive: true,
          },
        },
      },
    });

    if (!user) {
      return null;
    }

    const domainUser = userToDomain(user);

    if (!domainUser) {
      return null;
    }

    return {
      user: domainUser,
      schoolIsActive: user.school?.isActive ?? null,
    };
  };

  getStudentByAdmissionNumberAndSchoolCode = async (
    admissionNumber: string,
    schoolCode: string,
  ): Promise<LoginUserResultRecordDTO | null> => {
    const user = await prisma.user.findFirst({
      where: {
        admissionNumber,
        school: {
          schoolCode,
        },
      },
      include: {
        school: {
          select: {
            isActive: true,
          },
        },
      },
    });

    if (!user) {
      return null;
    }

    const domainUser = userToDomain(user);

    if (!domainUser) {
      return null;
    }

    return {
      user: domainUser,
      schoolIsActive: user.school?.isActive ?? null,
    };
  };

  getAuthContextById = async (id: string): Promise<AuthContextDTO | null> => {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        role: true,
        isActive: true,
        school: {
          select: {
            id: true,
            isActive: true,
          },
        },
      },
    });

    if (!user) {
      return null;
    }

    return {
      ...user,
      role: user.role as UserRoles,
    };
  };
}
