import prisma from "../../../../shared/infrastructure/database/postgresConfig.js";
import {
  AcademicYearListItemDTO,
  CreateAcademicYearDTO,
  EditAcademicYearDTO,
  GetAcademicYearsDTO,
} from "../../application/dtos/academicYearDto.js";
import { IAcademicYearRepository } from "../../application/interfaces/IAcademicYearRepository.js";

export default class AcademicYearRepository implements IAcademicYearRepository {
  getAcademicYears = async (
    filter: GetAcademicYearsDTO,
  ): Promise<AcademicYearListItemDTO[]> => {
    return prisma.academicYear.findMany({
      where: {
        ...(filter.schoolId !== undefined && { schoolId: filter.schoolId }),
        ...(filter.isCurrent !== undefined && { isCurrent: filter.isCurrent }),
      },
      select: {
        id: true,
        schoolId: true,
        name: true,
        startDate: true,
        endDate: true,
        isCurrent: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { startDate: "desc" },
    });
  };

  getAcademicYearById = async (
    id: string,
  ): Promise<AcademicYearListItemDTO | null> => {
    return prisma.academicYear.findUnique({
      where: { id },
      select: {
        id: true,
        schoolId: true,
        name: true,
        startDate: true,
        endDate: true,
        isCurrent: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  };

  academicYearExists = async (
    schoolId: string,
    name: string,
    excludeId?: string,
  ): Promise<boolean> => {
    const existing = await prisma.academicYear.findFirst({
      where: {
        schoolId,
        name: { equals: name, mode: "insensitive" },
        ...(excludeId !== undefined && { id: { not: excludeId } }),
      },
      select: { id: true },
    });

    return Boolean(existing);
  };

  createAcademicYear = async (
    data: CreateAcademicYearDTO,
  ): Promise<AcademicYearListItemDTO> => {
    const select = {
      id: true,
      schoolId: true,
      name: true,
      startDate: true,
      endDate: true,
      isCurrent: true,
      createdAt: true,
      updatedAt: true,
    } as const;

    if (data.isCurrent) {
      return prisma.$transaction(async (tx) => {
        await tx.academicYear.updateMany({
          where: { schoolId: data.schoolId, isCurrent: true },
          data: { isCurrent: false },
        });

        return tx.academicYear.create({
          data: {
            schoolId: data.schoolId,
            name: data.name,
            startDate: data.startDate,
            endDate: data.endDate,
            isCurrent: true,
          },
          select,
        });
      });
    }

    return prisma.academicYear.create({
      data: {
        schoolId: data.schoolId,
        name: data.name,
        startDate: data.startDate,
        endDate: data.endDate,
        isCurrent: false,
      },
      select,
    });
  };

  editAcademicYear = async (
    id: string,
    schoolId: string,
    data: EditAcademicYearDTO,
  ): Promise<AcademicYearListItemDTO> => {
    const select = {
      id: true,
      schoolId: true,
      name: true,
      startDate: true,
      endDate: true,
      isCurrent: true,
      createdAt: true,
      updatedAt: true,
    } as const;

    const updateData = {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.startDate !== undefined && { startDate: data.startDate }),
      ...(data.endDate !== undefined && { endDate: data.endDate }),
      ...(data.isCurrent !== undefined && { isCurrent: data.isCurrent }),
    };

    if (data.isCurrent) {
      return prisma.$transaction(async (tx) => {
        await tx.academicYear.updateMany({
          where: { schoolId, isCurrent: true, id: { not: id } },
          data: { isCurrent: false },
        });

        return tx.academicYear.update({
          where: { id },
          data: updateData,
          select,
        });
      });
    }

    return prisma.academicYear.update({
      where: { id },
      data: updateData,
      select,
    });
  };
}
