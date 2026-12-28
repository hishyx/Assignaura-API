import AppError from "../../../../shared/application/AppError.js";
import { AuthContextDTO } from "../../../../shared/application/dtos/tokenDto.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import prisma from "../../../../shared/infrastructure/database/postgresConfig.js";
import { LoginUserResultRecordDTO } from "../../application/dtos/authDto.js";
import {
  AccountCenterDTO,
  AccountCenterMemberDTO,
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

const accountCenterAccessWhere = (currentUserId: string) => ({
  OR: [
    { ownerId: currentUserId },
    {
      AND: [
        { isPrivate: false },
        { accounts: { some: { userId: currentUserId } } },
      ],
    },
  ],
});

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

  getSchoolDefaultPassword = async (
    schoolId: string,
  ): Promise<string | null> => {
    const school = await prisma.school.findUnique({
      where: { id: schoolId },
      select: { defaultPassword: true },
    });

    return school?.defaultPassword ?? null;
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

  private static readonly ACCOUNT_CENTER_SELECT = {
    id: true,
    ownerId: true,
    isPrivate: true,
    accounts: {
      orderBy: { createdAt: "asc" as const },
      select: {
        id: true,
        userId: true,
        user: {
          select: {
            name: true,
            email: true,
            admissionNumber: true,
            role: true,
            schoolId: true,
            profilePicUrl: true,
            school: {
              select: {
                id: true,
                name: true,
                schoolCode: true,
                logoUrl: true,
              },
            },
          },
        },
      },
    },
  } as const;

  private toAccountCenterMemberDTO = (
    item: {
      id: string;
      userId: string;
      user: {
        name: string;
        email: string | null;
        admissionNumber: string | null;
        role: string;
        schoolId: string | null;
        profilePicUrl: string | null;
        school: {
          id: string;
          name: string;
          schoolCode: string;
          logoUrl: string | null;
        } | null;
      };
    },
    isShared: boolean,
  ): AccountCenterMemberDTO => ({
    id: item.id,
    userId: item.userId,
    name: item.user.name,
    email: item.user.email,
    admissionNumber: item.user.admissionNumber,
    role: item.user.role as UserRoles,
    schoolId: item.user.schoolId,
    profilePicUrl: item.user.profilePicUrl,
    isShared,
    school: item.user.school,
  });

  private toAccountCenterDTO = (
    center: {
      id: string;
      ownerId: string;
      isPrivate: boolean;
      accounts: Parameters<UserRepository["toAccountCenterMemberDTO"]>[0][];
    },
    currentUserId: string,
  ): AccountCenterDTO => ({
    id: center.id,
    ownerId: center.ownerId,
    isPrivate: center.isPrivate,
    accounts: center.accounts.map((item) =>
      this.toAccountCenterMemberDTO(item, center.ownerId !== currentUserId),
    ),
  });

  getAccountCenter = async (
    currentUserId: string,
  ): Promise<AccountCenterDTO> => {
    const centers = await prisma.accountCenter.findMany({
      where: accountCenterAccessWhere(currentUserId),
      select: UserRepository.ACCOUNT_CENTER_SELECT,
      orderBy: { createdAt: "asc" },
    });

    const ownedCenter = centers.find((c) => c.ownerId === currentUserId);
    const orderedCenters = ownedCenter
      ? [ownedCenter, ...centers.filter((c) => c.id !== ownedCenter.id)]
      : centers;

    const seenUserIds = new Set<string>();
    const accounts: AccountCenterMemberDTO[] = [];

    for (const center of orderedCenters) {
      const isShared = center.ownerId !== currentUserId;
      for (const item of center.accounts) {
        if (!seenUserIds.has(item.userId)) {
          seenUserIds.add(item.userId);
          accounts.push(this.toAccountCenterMemberDTO(item, isShared));
        }
      }
    }

    return {
      id: ownedCenter?.id ?? null,
      ownerId: ownedCenter?.ownerId ?? currentUserId,
      isPrivate: ownedCenter?.isPrivate ?? false,
      accounts,
    };
  };

  isUserInAccountCenter = async (
    currentUserId: string,
    targetUserId: string,
  ): Promise<boolean> => {
    console.log(
      `current user id  = ${currentUserId} and target is ${targetUserId}`,
    );

    const center = await prisma.accountCenter.findFirst({
      where: {
        ...accountCenterAccessWhere(currentUserId),
        accounts: {
          some: { userId: targetUserId },
        },
      },
      select: { id: true },
    });

    return Boolean(center);
  };

  addAccountToCenter = async (
    currentUserId: string,
    targetUserId: string,
    isPrivate?: boolean,
  ): Promise<AccountCenterDTO> => {
    const center = await prisma.$transaction(async (tx) => {
      let existingCenter = await tx.accountCenter.findFirst({
        where: accountCenterAccessWhere(currentUserId),
        select: { id: true, ownerId: true },
      });

      if (!existingCenter) {
        existingCenter = await tx.accountCenter.create({
          data: {
            ownerId: currentUserId,
            isPrivate: isPrivate ?? false,
            accounts: {
              createMany: {
                data: [{ userId: currentUserId }, { userId: targetUserId }],
              },
            },
          },
          select: { id: true, ownerId: true },
        });
      } else {
        const alreadyLinked = await tx.accountCenterAccount.findUnique({
          where: {
            accountCenterId_userId: {
              accountCenterId: existingCenter.id,
              userId: targetUserId,
            },
          },
          select: { id: true },
        });

        if (alreadyLinked) {
          throw new AppError("Account already linked to account center", 409);
        }

        if (
          isPrivate !== undefined &&
          existingCenter.ownerId === currentUserId
        ) {
          await tx.accountCenter.update({
            where: { id: existingCenter.id },
            data: { isPrivate },
          });
        }

        await tx.accountCenterAccount.createMany({
          data: [{ userId: currentUserId }, { userId: targetUserId }].map(
            (item) => ({
              accountCenterId: existingCenter!.id,
              userId: item.userId,
            }),
          ),
          skipDuplicates: true,
        });
      }

      return tx.accountCenter.findUniqueOrThrow({
        where: { id: existingCenter.id },
        select: UserRepository.ACCOUNT_CENTER_SELECT,
      });
    });

    return this.toAccountCenterDTO(center, currentUserId);
  };

  updateAccountCenterPrivacy = async (
    currentUserId: string,
    isPrivate: boolean,
  ): Promise<void> => {
    await prisma.accountCenter.upsert({
      where: { ownerId: currentUserId },
      update: { isPrivate },
      create: {
        ownerId: currentUserId,
        isPrivate,
        accounts: {
          create: { userId: currentUserId },
        },
      },
      select: { id: true },
    });
  };

  removeAccountFromCenter = async (
    currentUserId: string,
    targetUserId: string,
  ): Promise<AccountCenterDTO> => {
    const center = await prisma.$transaction(async (tx) => {
      const existingCenter = await tx.accountCenter.findFirst({
        where: accountCenterAccessWhere(currentUserId),
        select: { id: true, ownerId: true },
      });

      if (!existingCenter) {
        throw new AppError("Account center not found", 404);
      }

      if (targetUserId === existingCenter.ownerId) {
        throw new AppError("Cannot remove account center owner", 403);
      }

      const deleted = await tx.accountCenterAccount.deleteMany({
        where: {
          accountCenterId: existingCenter.id,
          userId: targetUserId,
        },
      });

      if (deleted.count === 0) {
        throw new AppError("Target account is not in your account center", 404);
      }

      return tx.accountCenter.findUniqueOrThrow({
        where: { id: existingCenter.id },
        select: UserRepository.ACCOUNT_CENTER_SELECT,
      });
    });

    return this.toAccountCenterDTO(center, currentUserId);
  };
}
