import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import prisma from "../../../../shared/infrastructure/database/postgresConfig.js";
import {
  CreateTeachingAssignmentDTO,
  EditTeachingAssignmentDTO,
  GetTeachingAssignmentsDTO,
  TeacherAnalyticsStatsDTO,
  TeachingAssignmentItemDTO,
} from "../../application/dtos/teachingAssignmentDto.js";
import { ITeachingAssignmentRepository } from "../../application/interfaces/ITeachingAssignmentRepository.js";

const TEACHING_ASSIGNMENT_SELECT = {
  id: true,
  schoolId: true,
  teacherId: true,
  subjectId: true,
  classroomId: true,
  createdAt: true,
  updatedAt: true,
  teacher: {
    select: {
      id: true,
      name: true,
      email: true,
      profilePicUrl: true,
    },
  },
  subject: {
    select: {
      id: true,
      name: true,
    },
  },
  classroom: {
    select: {
      id: true,
      class: true,
      division: true,
      academicYear: {
        select: {
          id: true,
          name: true,
          isCurrent: true,
        },
      },
    },
  },
} as const;

export default class TeachingAssignmentRepository
  implements ITeachingAssignmentRepository
{
  getTeachingAssignments = async (
    filter: GetTeachingAssignmentsDTO,
  ): Promise<TeachingAssignmentItemDTO[]> => {
    return prisma.teachingAssignment.findMany({
      where: {
        ...(filter.schoolId !== undefined && { schoolId: filter.schoolId }),
        ...(filter.teacherId !== undefined && { teacherId: filter.teacherId }),
        ...(filter.subjectId !== undefined && { subjectId: filter.subjectId }),
        ...(filter.classroomId !== undefined
          ? { classroomId: filter.classroomId }
          : filter.classroomIds !== undefined && {
              classroomId: { in: filter.classroomIds },
            }),
      },
      select: TEACHING_ASSIGNMENT_SELECT,
      orderBy: [{ createdAt: "desc" }],
    });
  };

  getTeachingAssignmentById = async (
    id: string,
  ): Promise<TeachingAssignmentItemDTO | null> => {
    return prisma.teachingAssignment.findUnique({
      where: { id },
      select: TEACHING_ASSIGNMENT_SELECT,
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

  isActiveSubjectInSchool = async (
    subjectId: string,
    schoolId: string,
  ): Promise<boolean> => {
    const subject = await prisma.subject.findFirst({
      where: {
        id: subjectId,
        schoolId,
        isActive: true,
      },
      select: { id: true },
    });

    return Boolean(subject);
  };

  isActiveClassroomInSchool = async (
    classroomId: string,
    schoolId: string,
  ): Promise<boolean> => {
    const classroom = await prisma.classRoom.findFirst({
      where: {
        id: classroomId,
        schoolId,
        isActive: true,
      },
      select: { id: true },
    });

    return Boolean(classroom);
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

  getStudentActiveClassroomIds = async (
    studentId: string,
    schoolId: string,
  ): Promise<string[]> => {
    const enrollments = await prisma.studentEnrollment.findMany({
      where: {
        studentId,
        schoolId,
        status: "ACTIVE",
      },
      select: { classroomId: true },
    });

    return enrollments.map((e) => e.classroomId);
  };

  assignmentExists = async (
    schoolId: string,
    teacherId: string,
    subjectId: string,
    classroomId: string,
    excludeId?: string,
  ): Promise<boolean> => {
    const existing = await prisma.teachingAssignment.findFirst({
      where: {
        schoolId,
        teacherId,
        subjectId,
        classroomId,
        ...(excludeId !== undefined && { id: { not: excludeId } }),
      },
      select: { id: true },
    });

    return Boolean(existing);
  };

  createTeachingAssignment = async (
    data: CreateTeachingAssignmentDTO,
  ): Promise<TeachingAssignmentItemDTO> => {
    return prisma.teachingAssignment.create({
      data: {
        schoolId: data.schoolId,
        teacherId: data.teacherId,
        subjectId: data.subjectId,
        classroomId: data.classroomId,
      },
      select: TEACHING_ASSIGNMENT_SELECT,
    });
  };

  editTeachingAssignment = async (
    id: string,
    data: EditTeachingAssignmentDTO,
  ): Promise<TeachingAssignmentItemDTO> => {
    return prisma.teachingAssignment.update({
      where: { id },
      data: {
        ...(data.teacherId !== undefined && { teacherId: data.teacherId }),
        ...(data.subjectId !== undefined && { subjectId: data.subjectId }),
        ...(data.classroomId !== undefined && {
          classroomId: data.classroomId,
        }),
      },
      select: TEACHING_ASSIGNMENT_SELECT,
    });
  };

  deleteTeachingAssignment = async (
    id: string,
  ): Promise<TeachingAssignmentItemDTO> => {
    return prisma.teachingAssignment.delete({
      where: { id },
      select: TEACHING_ASSIGNMENT_SELECT,
    });
  };

  getTeacherAnalyticsStats = async (
    teacherId: string,
    schoolId: string,
  ): Promise<TeacherAnalyticsStatsDTO> => {
    const [assignments, classTeacherClassrooms, currentAcademicYear] =
      await Promise.all([
        prisma.teachingAssignment.findMany({
          where: { teacherId, schoolId },
          select: { classroomId: true, subjectId: true },
        }),
        prisma.classRoom.findMany({
          where: { schoolId, classTeacherId: teacherId, isActive: true },
          select: { id: true, class: true, division: true },
          orderBy: [{ class: "asc" }, { division: "asc" }],
        }),
        prisma.academicYear.findFirst({
          where: { schoolId, isCurrent: true },
          select: { id: true, name: true, startDate: true, endDate: true },
        }),
      ]);

    const taughtClassroomIds = new Set(assignments.map((a) => a.classroomId));
    const subjectIds = new Set(assignments.map((a) => a.subjectId));
    const allClassroomIds = Array.from(
      new Set([
        ...taughtClassroomIds,
        ...classTeacherClassrooms.map((c) => c.id),
      ]),
    );

    const totalStudents =
      allClassroomIds.length > 0
        ? await prisma.studentEnrollment.count({
            where: {
              schoolId,
              classroomId: { in: allClassroomIds },
              status: "ACTIVE",
            },
          })
        : 0;

    return {
      teachingLoad: {
        totalAssignments: assignments.length,
        classroomsCount: taughtClassroomIds.size,
        subjectsCount: subjectIds.size,
      },
      classTeacherClassrooms,
      totalStudents,
      currentAcademicYear,
    };
  };
}
