import {
  School as PrismaSchool,
  UserRole,
} from "../../../../../generated/prisma/client.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import prisma from "../../../../shared/infrastructure/database/postgresConfig.js";
import {
  addSchoolDTO,
  SchoolRepositoryResultDTO,
} from "../../application/dtos/creationDTOs.js";
import {
  EditSchoolDataDTO,
  SchoolRequestDTO,
  SchoolWithUsersDTO,
} from "../../application/dtos/schoolDTOs.js";
import { ISchoolRepository } from "../../application/interfaces/ISchoolRepository.js";
import { School } from "../../domain/entities/School.js";
import schoolToDomain from "../mappers/schoolToDomain.js";

const SCHOOL_USERS_SELECT = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  profilePicUrl: true,
  isActive: true,
} as const;

type PrismaSchoolWithUsers = PrismaSchool & {
  users: {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    role: UserRole;
    profilePicUrl: string | null;
    isActive: boolean;
  }[];
};

const toSchoolWithUsers = (
  record: PrismaSchoolWithUsers | null,
): SchoolWithUsersDTO | null => {
  if (!record) return null;

  const domainSchool = schoolToDomain(record);
  if (!domainSchool) return null;

  return {
    school: domainSchool,
    users: record.users.map((u) => ({
      ...u,
      role: u.role as UserRoles,
    })),
  };
};

export default class SchoolRepository implements ISchoolRepository {
  async addSchool(
    schoolData: addSchoolDTO,
  ): Promise<SchoolRepositoryResultDTO> {
    const school = await prisma.school.create({
      data: {
        name: schoolData.name,
        schoolCode: schoolData.schoolCode,
        defaultPassword: schoolData.defaultPassword,
        logoUrl: schoolData.logoUrl ?? null,
        logoPublicId: schoolData.logoPublicId ?? null,
        bannerUrl: schoolData.bannerUrl ?? null,
        bannerPublicId: schoolData.bannerPublicId ?? null,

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

  async editSchool(
    schoolId: string,
    schoolData: EditSchoolDataDTO,
  ): Promise<SchoolWithUsersDTO | null> {
    const hasAdminUpdates =
      Boolean(schoolData.adminsToRemove?.length) ||
      Boolean(schoolData.adminsToAdd?.length);

    const updatedSchool = await prisma.school.update({
      where: { id: schoolId },
      data: {
        ...(schoolData.name !== undefined && { name: schoolData.name }),
        ...(schoolData.schoolCode !== undefined && {
          schoolCode: schoolData.schoolCode,
        }),
        ...(schoolData.defaultPassword !== undefined && {
          defaultPassword: schoolData.defaultPassword,
        }),
        ...(schoolData.logoUrl !== undefined && {
          logoUrl: schoolData.logoUrl,
        }),
        ...(schoolData.logoPublicId !== undefined && {
          logoPublicId: schoolData.logoPublicId,
        }),
        ...(schoolData.bannerUrl !== undefined && {
          bannerUrl: schoolData.bannerUrl,
        }),
        ...(schoolData.bannerPublicId !== undefined && {
          bannerPublicId: schoolData.bannerPublicId,
        }),
        ...(schoolData.isActive !== undefined && {
          isActive: schoolData.isActive,
        }),
        ...(hasAdminUpdates && {
          users: {
            ...(schoolData.adminsToRemove?.length && {
              updateMany: {
                where: {
                  id: { in: schoolData.adminsToRemove },
                  schoolId,
                  role: "SCHOOL_ADMIN",
                },
                data: { isActive: false },
              },
            }),
            ...(schoolData.adminsToAdd?.length && {
              create: schoolData.adminsToAdd.map((admin) => ({
                name: admin.name,
                email: admin.email,
                passwordHash: admin.password,
                role: "SCHOOL_ADMIN",
              })),
            }),
          },
        }),
      },
      include: {
        users: {
          select: SCHOOL_USERS_SELECT,
        },
      },
    });

    return toSchoolWithUsers(updatedSchool);
  }

  async getSchool(id: string): Promise<SchoolWithUsersDTO | null> {
    const schoolWithUsers = await prisma.school.findUnique({
      where: { id },
      include: {
        users: {
          select: SCHOOL_USERS_SELECT,
        },
      },
    });

    return toSchoolWithUsers(schoolWithUsers);
  }

  async getSchools(): Promise<School[]> {
    const schools = await prisma.school.findMany();

    return schools
      .map((school) => schoolToDomain(school))
      .filter((school): school is School => school !== null);
  }

  async getSchoolCount(): Promise<{
    total: number;
    active: number;
    inactive: number;
  }> {
    const counts = await prisma.school.groupBy({
      by: ["isActive"],
      _count: { _all: true },
    });

    const active = counts.find((c) => c.isActive)?._count._all ?? 0;
    const inactive = counts.find((c) => !c.isActive)?._count._all ?? 0;

    return {
      total: active + inactive,
      active,
      inactive,
    };
  }

  async schoolCodeIsAvailable(code: string): Promise<boolean> {
    const school = await prisma.school.findFirst({
      where: { schoolCode: code },
      select: { id: true },
    });

    return !school;
  }

  async createSchoolRequest(email: string): Promise<SchoolRequestDTO> {
    return prisma.schoolRequest.upsert({
      where: { email },
      update: {},
      create: { email },
    });
  }

  async getSchoolRequests(): Promise<SchoolRequestDTO[]> {
    return prisma.schoolRequest.findMany({
      orderBy: { createdAt: "desc" },
    });
  }
}
