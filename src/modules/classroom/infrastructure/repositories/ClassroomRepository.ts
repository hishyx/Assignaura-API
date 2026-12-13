import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import prisma from "../../../../shared/infrastructure/database/postgresConfig.js";
import {
  ClassroomDetailDTO,
  ClassroomListItemDTO,
  CreateClassroomRepoDTO,
  EditClassroomDTO,
  GetClassroomsDTO,
  SchoolClassroomStatsDTO,
} from "../../application/dtos/classroomDto.js";
import { IClassroomRepository } from "../../application/interfaces/IClassroomRepository.js";

const CLASSROOM_LIST_SELECT = {
  id: true,
  class: true,
  division: true,
  schoolId: true,
  academicYearId: true,
  classTeacherId: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  academicYear: {
    select: {
      id: true,
      name: true,
      isCurrent: true,
    },
  },
  classTeacher: {
    select: {
      id: true,
      name: true,
      email: true,
      profilePicUrl: true,
    },
  },
} as const;

export default class ClassroomRepository implements IClassroomRepository {
  getClassrooms = async (
    filter: GetClassroomsDTO,
  ): Promise<ClassroomListItemDTO[]> => {
    return prisma.classRoom.findMany({
      where: {
        ...(filter.schoolId !== undefined && { schoolId: filter.schoolId }),
        ...(filter.academicYearId !== undefined && {
          academicYearId: filter.academicYearId,
        }),
        ...(filter.classTeacherId !== undefined && {
          classTeacherId: filter.classTeacherId,
        }),
        ...(filter.isActive !== undefined && { isActive: filter.isActive }),
      },
      select: CLASSROOM_LIST_SELECT,
      orderBy: [{ class: "asc" }, { division: "asc" }],
    });
  };

  getClassroomById = async (id: string): Promise<ClassroomDetailDTO | null> => {
    return prisma.classRoom.findUnique({
      where: { id },
      select: {
        id: true,
        class: true,
        division: true,
        schoolId: true,
        academicYearId: true,
        classTeacherId: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        school: {
          select: {
            id: true,
            name: true,
            schoolCode: true,
          },
        },
        academicYear: {
          select: {
            id: true,
            name: true,
            startDate: true,
            endDate: true,
            isCurrent: true,
          },
        },
        classTeacher: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            profilePicUrl: true,
          },
        },
      },
    });
  };

  getSchoolClassroomStats = async (
    schoolId: string,
  ): Promise<SchoolClassroomStatsDTO> => {
    const [rooms, currentAcademicYear] = await Promise.all([
      prisma.classRoom.findMany({
        where: { schoolId },
        select: {
          isActive: true,
          classTeacherId: true,
        },
      }),
      prisma.academicYear.findFirst({
        where: { schoolId, isCurrent: true },
        select: {
          id: true,
          name: true,
          startDate: true,
          endDate: true,
        },
      }),
    ]);

    let active = 0;
    let inactive = 0;
    let unassigned = 0;

    for (const room of rooms) {
      if (room.isActive) active++;
      else inactive++;

      if (!room.classTeacherId) unassigned++;
    }

    return {
      classrooms: {
        total: rooms.length,
        active,
        inactive,
        unassigned,
      },
      currentAcademicYear,
    };
  };

  findCurrentAcademicYear = async (
    schoolId: string,
  ): Promise<{ id: string } | null> => {
    return prisma.academicYear.findFirst({
      where: { schoolId, isCurrent: true },
      select: { id: true },
    });
  };

  isActiveTeacherInSchool = async (
    teacherId: string,
    schoolId: string,
  ): Promise<boolean> => {
    const teacher = await prisma.user.findFirst({
      where: {
        id: teacherId,
        schoolId,
        role: UserRoles.TEACHER,
        isActive: true,
      },
      select: { id: true },
    });

    return Boolean(teacher);
  };

  classroomExists = async (
    schoolId: string,
    academicYearId: string,
    className: string,
    division: string,
    excludeClassroomId?: string,
  ): Promise<boolean> => {
    const existing = await prisma.classRoom.findFirst({
      where: {
        schoolId,
        academicYearId,
        class: { equals: className, mode: "insensitive" },
        division: { equals: division, mode: "insensitive" },
        ...(excludeClassroomId !== undefined && {
          id: { not: excludeClassroomId },
        }),
      },
      select: { id: true },
    });

    return Boolean(existing);
  };

  createClassroom = async (
    data: CreateClassroomRepoDTO,
  ): Promise<ClassroomListItemDTO> => {
    return prisma.classRoom.create({
      data: {
        class: data.class,
        division: data.division,
        schoolId: data.schoolId,
        academicYearId: data.academicYearId,
        classTeacherId: data.classTeacherId ?? null,
      },
      select: CLASSROOM_LIST_SELECT,
    });
  };

  editClassroom = async (
    id: string,
    data: EditClassroomDTO,
  ): Promise<ClassroomListItemDTO> => {
    return prisma.classRoom.update({
      where: { id },
      data: {
        ...(data.class !== undefined && { class: data.class }),
        ...(data.division !== undefined && { division: data.division }),
        ...(data.classTeacherId !== undefined && {
          classTeacherId: data.classTeacherId,
        }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
      },
      select: CLASSROOM_LIST_SELECT,
    });
  };
}
