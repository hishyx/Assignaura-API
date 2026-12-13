import prisma from "../../../../shared/infrastructure/database/postgresConfig.js";
import {
  CreateSubjectDTO,
  EditSubjectDTO,
  GetSubjectsDTO,
  SubjectListItemDTO,
} from "../../application/dtos/subjectDto.js";
import { ISubjectRepository } from "../../application/interfaces/ISubjectRepository.js";

const SUBJECT_SELECT = {
  id: true,
  name: true,
  schoolId: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} as const;

export default class SubjectRepository implements ISubjectRepository {
  getSubjects = async (
    filter: GetSubjectsDTO,
  ): Promise<SubjectListItemDTO[]> => {
    return prisma.subject.findMany({
      where: {
        ...(filter.schoolId !== undefined && { schoolId: filter.schoolId }),
        ...(filter.isActive !== undefined && { isActive: filter.isActive }),
      },
      select: SUBJECT_SELECT,
      orderBy: { name: "asc" },
    });
  };

  getSubjectById = async (id: string): Promise<SubjectListItemDTO | null> => {
    return prisma.subject.findUnique({
      where: { id },
      select: SUBJECT_SELECT,
    });
  };

  subjectExists = async (
    schoolId: string,
    name: string,
    excludeSubjectId?: string,
  ): Promise<boolean> => {
    const existing = await prisma.subject.findFirst({
      where: {
        schoolId,
        name: { equals: name, mode: "insensitive" },
        ...(excludeSubjectId !== undefined && {
          id: { not: excludeSubjectId },
        }),
      },
      select: { id: true },
    });

    return Boolean(existing);
  };

  createSubject = async (
    data: CreateSubjectDTO,
  ): Promise<SubjectListItemDTO> => {
    return prisma.subject.create({
      data: {
        name: data.name,
        schoolId: data.schoolId,
      },
      select: SUBJECT_SELECT,
    });
  };

  editSubject = async (
    id: string,
    data: EditSubjectDTO,
  ): Promise<SubjectListItemDTO> => {
    return prisma.subject.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
      },
      select: SUBJECT_SELECT,
    });
  };

  softDeleteSubject = async (id: string): Promise<SubjectListItemDTO> => {
    return prisma.subject.update({
      where: { id },
      data: { isActive: false },
      select: SUBJECT_SELECT,
    });
  };
}
