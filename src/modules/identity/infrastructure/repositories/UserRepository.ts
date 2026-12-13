import AppError from "../../../../shared/application/AppError.js";
import { AuthContextDTO } from "../../../../shared/application/dtos/tokenDto.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import prisma from "../../../../shared/infrastructure/database/postgresConfig.js";
import { LoginUserResultRecordDTO } from "../../application/dtos/authDto.js";
import {
  BaseUserRecord,
  CreateUserRepoDTO,
  EditUserRepoDTO,
  RoleCountBreakdownDTO,
  UserFilterDTO,
  UserListItemDTO,
  UserRoleCountsDTO,
} from "../../application/dtos/userDto.js";
import { IUserRepository } from "../../application/interfaces/IUserRepository.js";
import userToDomain from "../mappers/userToDomain.js";

const USER_LIST_SELECT = {
  id: true,
  name: true,
  email: true,
  phone: true,
  admissionNumber: true,
  role: true,
  schoolId: true,
  profilePicUrl: true,
  isActive: true,
} as const;

export default class UserRepository implements IUserRepository {
  emailExists = async (email: string): Promise<boolean> => {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    return Boolean(user);
  };

  admissionNumberExists = async (
    schoolId: string,
    admissionNumber: string,
  ): Promise<boolean> => {
    const user = await prisma.user.findUnique({
      where: {
        schoolId_admissionNumber: {
          schoolId,
          admissionNumber,
        },
      },
      select: { id: true },
    });

    return Boolean(user);
  };

  createUser = async (data: CreateUserRepoDTO): Promise<UserListItemDTO> => {
    if (data.role === UserRoles.STUDENT && data.classroomId && data.schoolId) {
      const classroom = await prisma.classRoom.findFirst({
        where: {
          id: data.classroomId,
          schoolId: data.schoolId,
          isActive: true,
        },
        select: {
          id: true,
          academicYearId: true,
        },
      });

      if (!classroom) {
        throw new AppError(
          "Valid active classroom in this school not found",
          400,
        );
      }

      const user = await prisma.$transaction(async (tx) => {
        const createdUser = await tx.user.create({
          data: {
            name: data.name,
            email: data.email ?? null,
            phone: data.phone ?? null,
            admissionNumber: data.admissionNumber ?? null,
            passwordHash: data.passwordHash,
            role: data.role,
            schoolId: data.schoolId ?? null,
            profilePicUrl: data.profilePicUrl ?? null,
            profilePicPublicId: data.profilePicPublicId ?? null,
          },
          select: USER_LIST_SELECT,
        });

        await tx.studentEnrollment.create({
          data: {
            studentId: createdUser.id,
            schoolId: data.schoolId!,
            classroomId: classroom.id,
            academicYearId: classroom.academicYearId,
            status: "ACTIVE",
          },
        });

        return createdUser;
      });

      return {
        ...user,
        role: user.role as UserRoles,
      };
    }

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email ?? null,
        phone: data.phone ?? null,
        admissionNumber: data.admissionNumber ?? null,
        passwordHash: data.passwordHash,
        role: data.role,
        schoolId: data.schoolId ?? null,
        profilePicUrl: data.profilePicUrl ?? null,
        profilePicPublicId: data.profilePicPublicId ?? null,
      },
      select: USER_LIST_SELECT,
    });

    return {
      ...user,
      role: user.role as UserRoles,
    };
  };

  editUser = async (
    id: string,
    data: EditUserRepoDTO,
  ): Promise<UserListItemDTO | null> => {
    const user = await prisma.$transaction(async (tx) => {
      const updatedUser = await tx.user.update({
        where: { id },
        data: {
          ...(data.name !== undefined && { name: data.name }),
          ...(data.email !== undefined && { email: data.email }),
          ...(data.phone !== undefined && { phone: data.phone }),
          ...(data.admissionNumber !== undefined && {
            admissionNumber: data.admissionNumber,
          }),
          ...(data.passwordHash !== undefined && {
            passwordHash: data.passwordHash,
          }),
          ...(data.profilePicUrl !== undefined && {
            profilePicUrl: data.profilePicUrl,
          }),
          ...(data.profilePicPublicId !== undefined && {
            profilePicPublicId: data.profilePicPublicId,
          }),
          ...(data.isActive !== undefined && { isActive: data.isActive }),
        },
        select: USER_LIST_SELECT,
      });

      if (data.classroomId && updatedUser.schoolId) {
        const classroom = await tx.classRoom.findFirst({
          where: {
            id: data.classroomId,
            schoolId: updatedUser.schoolId,
            isActive: true,
          },
          select: {
            id: true,
            academicYearId: true,
          },
        });

        if (!classroom) {
          throw new AppError(
            "Valid active classroom in this school not found",
            400,
          );
        }

        const existingEnrollment = await tx.studentEnrollment.findFirst({
          where: {
            studentId: updatedUser.id,
            academicYearId: classroom.academicYearId,
            status: "ACTIVE",
          },
          select: {
            id: true,
            classroomId: true,
          },
        });

        if (existingEnrollment) {
          if (existingEnrollment.classroomId !== classroom.id) {
            await tx.studentEnrollment.update({
              where: { id: existingEnrollment.id },
              data: { classroomId: classroom.id },
            });
          }
        } else {
          await tx.studentEnrollment.create({
            data: {
              studentId: updatedUser.id,
              schoolId: updatedUser.schoolId,
              classroomId: classroom.id,
              academicYearId: classroom.academicYearId,
              status: "ACTIVE",
            },
          });
        }
      }

      return updatedUser;
    });

    return {
      ...user,
      role: user.role as UserRoles,
    };
  };

  getUserById = async (id: string): Promise<UserListItemDTO | null> => {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        ...USER_LIST_SELECT,
        enrollments: {
          where: { status: "ACTIVE" },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            classroom: {
              select: {
                id: true,
                class: true,
                division: true,
                academicYearId: true,
              },
            },
          },
        },
      },
    });

    if (!user) return null;

    const { enrollments, ...rest } = user;

    return {
      ...rest,
      role: user.role as UserRoles,
      classroom: enrollments[0]?.classroom ?? null,
    };
  };

  getUserProfilePicPublicId = async (id: string): Promise<string | null> => {
    const user = await prisma.user.findUnique({
      where: { id },
      select: { profilePicPublicId: true },
    });

    return user?.profilePicPublicId ?? null;
  };

  getUsers = async (filter: UserFilterDTO): Promise<UserListItemDTO[]> => {
    const users = await prisma.user.findMany({
      where: {
        ...(filter.schoolId !== undefined && { schoolId: filter.schoolId }),
        ...(filter.role !== undefined && { role: filter.role }),
        ...(filter.classroomId !== undefined && {
          enrollments: {
            some: {
              classroomId: filter.classroomId,
              status: "ACTIVE",
            },
          },
        }),
      },
      select: USER_LIST_SELECT,
    });

    return users.map((user) => ({
      ...user,
      role: user.role as UserRoles,
    }));
  };

  getClassroomAuthInfo = async (
    classroomId: string,
  ): Promise<{ schoolId: string; classTeacherId: string | null } | null> => {
    return prisma.classRoom.findUnique({
      where: { id: classroomId },
      select: {
        schoolId: true,
        classTeacherId: true,
      },
    });
  };

  isStudentOfClassTeacher = async (
    studentId: string,
    teacherId: string,
    schoolId: string,
  ): Promise<boolean> => {
    const enrollment = await prisma.studentEnrollment.findFirst({
      where: {
        studentId,
        schoolId,
        status: "ACTIVE",
        classroom: {
          classTeacherId: teacherId,
        },
      },
      select: { id: true },
    });

    return Boolean(enrollment);
  };

  getUserCountsByRole = async (
    schoolId?: string,
  ): Promise<UserRoleCountsDTO> => {
    const counts = await prisma.user.groupBy({
      by: ["role", "isActive"],
      where: {
        ...(schoolId !== undefined && { schoolId }),
      },
      _count: { _all: true },
    });

    const emptyBreakdown = (): RoleCountBreakdownDTO => ({
      total: 0,
      active: 0,
      inactive: 0,
    });

    const byRole: Record<UserRoles, RoleCountBreakdownDTO> = {
      [UserRoles.STUDENT]: emptyBreakdown(),
      [UserRoles.TEACHER]: emptyBreakdown(),
      [UserRoles.SCHOOL_ADMIN]: emptyBreakdown(),
      [UserRoles.PLATFORM_ADMIN]: emptyBreakdown(),
    };

    let active = 0;
    let inactive = 0;

    for (const row of counts) {
      const count = row._count._all;
      const roleEntry = byRole[row.role as UserRoles];
      roleEntry.total += count;

      if (row.isActive) {
        roleEntry.active += count;
        active += count;
      } else {
        roleEntry.inactive += count;
        inactive += count;
      }
    }

    return {
      total: active + inactive,
      active,
      inactive,
      byRole,
    };
  };

  getBaseUserById = async (id: string): Promise<BaseUserRecord | null> => {
    const user = await prisma.user.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        admissionNumber: true,
        role: true,
        schoolId: true,
        profilePicUrl: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        school: {
          select: {
            name: true,
            schoolCode: true,
            logoUrl: true,
          },
        },
      },
    });

    if (!user) return null;

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      admissionNumber: user.admissionNumber,
      role: user.role as UserRoles,
      schoolId: user.schoolId,
      profilePicUrl: user.profilePicUrl,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      school: user.school
        ? {
            name: user.school.name,
            schoolCode: user.school.schoolCode,
            logo: user.school.logoUrl,
          }
        : null,
    };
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
        role: UserRoles.STUDENT,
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
        schoolId: true,
        profilePicUrl: true,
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
