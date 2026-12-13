import prisma from "../../../../shared/infrastructure/database/postgresConfig.js";
import {
  AssignmentDetailDTO,
  AssignmentListItemDTO,
  CreateAssignmentRepoDTO,
  EditAssignmentRepoDTO,
  GetAssignmentsDTO,
  StudentAnalyticsStatsDTO,
  StudentAssignmentDetailDTO,
  StudentAssignmentListItemDTO,
} from "../../application/dtos/assignmentDto.js";
import { IAssignmentRepository } from "../../application/interfaces/IAssignmentRepository.js";

const ASSIGNMENT_DETAIL_SELECT = {
  id: true,
  teachingAssignmentId: true,
  createdBy: true,
  title: true,
  description: true,
  dueAt: true,
  allowLateSubmissions: true,
  status: true,
  publishedAt: true,
  createdAt: true,
  updatedAt: true,
  teachingAssignment: {
    select: {
      id: true,
      teacherId: true,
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
            },
          },
        },
      },
    },
  },
  attachments: {
    select: {
      id: true,
      fileName: true,
      fileKey: true,
      mimeType: true,
      fileSize: true,
      sequence: true,
      createdAt: true,
    },
    orderBy: { sequence: "asc" as const },
  },
  _count: {
    select: {
      submissions: true,
    },
  },
} as const;

export default class AssignmentRepository implements IAssignmentRepository {
  getAssignments = async (
    filter: GetAssignmentsDTO,
  ): Promise<AssignmentListItemDTO[]> => {
    return prisma.assignment.findMany({
      where: {
        teachingAssignment: {
          teacherId: filter.teacherId,
        },
        ...(filter.teachingAssignmentId !== undefined && {
          teachingAssignmentId: filter.teachingAssignmentId,
        }),
        ...(filter.status !== undefined && { status: filter.status }),
      },
      select: {
        id: true,
        teachingAssignmentId: true,
        createdBy: true,
        title: true,
        description: true,
        dueAt: true,
        allowLateSubmissions: true,
        status: true,
        publishedAt: true,
        createdAt: true,
        updatedAt: true,
        teachingAssignment: {
          select: {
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
              },
            },
          },
        },
        _count: {
          select: {
            submissions: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  };

  getStudentAssignments = async (
    studentId: string,
  ): Promise<StudentAssignmentListItemDTO[]> => {
    const enrollment = await prisma.studentEnrollment.findFirst({
      where: {
        studentId,
        status: "ACTIVE",
      },
      orderBy: { createdAt: "desc" },
      select: { classroomId: true },
    });

    if (!enrollment) {
      return [];
    }

    const assignments = await prisma.assignment.findMany({
      where: {
        status: "PUBLISHED",
        teachingAssignment: {
          classroomId: enrollment.classroomId,
        },
      },
      select: {
        id: true,
        title: true,
        description: true,
        dueAt: true,
        allowLateSubmissions: true,
        publishedAt: true,
        teachingAssignment: {
          select: {
            subject: {
              select: {
                id: true,
                name: true,
              },
            },
            teacher: {
              select: {
                id: true,
                name: true,
                profilePicUrl: true,
              },
            },
          },
        },
        submissions: {
          where: { studentId },
          take: 1,
          select: {
            id: true,
            status: true,
            submittedAt: true,
            evaluation: {
              select: {
                marksObtained: true,
                feedback: true,
                evaluatedAt: true,
              },
            },
          },
        },
      },
      orderBy: { dueAt: "asc" },
    });

    return assignments.map((assignment) => {
      const sub = assignment.submissions[0] ?? null;

      return {
        id: assignment.id,
        title: assignment.title,
        description: assignment.description,
        dueAt: assignment.dueAt,
        allowLateSubmissions: assignment.allowLateSubmissions,
        publishedAt: assignment.publishedAt,
        subject: assignment.teachingAssignment.subject,
        teacher: assignment.teachingAssignment.teacher,
        submission: sub
          ? {
              id: sub.id,
              status: sub.status,
              submittedAt: sub.submittedAt,
              evaluation: sub.evaluation
                ? {
                    marksObtained: Number(sub.evaluation.marksObtained),
                    feedback: sub.evaluation.feedback,
                    evaluatedAt: sub.evaluation.evaluatedAt,
                  }
                : null,
            }
          : null,
      };
    });
  };

  getStudentAssignmentById = async (
    assignmentId: string,
    studentId: string,
  ): Promise<StudentAssignmentDetailDTO | null> => {
    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
      select: {
        id: true,
        status: true,
        title: true,
        description: true,
        dueAt: true,
        allowLateSubmissions: true,
        publishedAt: true,
        teachingAssignment: {
          select: {
            classroomId: true,
            subject: {
              select: { id: true, name: true },
            },
            teacher: {
              select: { id: true, name: true, profilePicUrl: true },
            },
          },
        },
        attachments: {
          select: {
            id: true,
            fileName: true,
            fileKey: true,
            mimeType: true,
            fileSize: true,
            sequence: true,
            createdAt: true,
          },
          orderBy: { sequence: "asc" },
        },
        submissions: {
          where: { studentId },
          take: 1,
          select: {
            id: true,
            status: true,
            submittedAt: true,
            attachments: {
              select: {
                id: true,
                fileName: true,
                fileKey: true,
                mimeType: true,
                fileSize: true,
                sequence: true,
                createdAt: true,
              },
              orderBy: { sequence: "asc" },
            },
            evaluation: {
              select: {
                marksObtained: true,
                feedback: true,
                evaluatedAt: true,
              },
            },
          },
        },
      },
    });

    if (!assignment) {
      return null;
    }

    const sub = assignment.submissions[0] ?? null;

    return {
      id: assignment.id,
      classroomId: assignment.teachingAssignment.classroomId,
      status: assignment.status,
      title: assignment.title,
      description: assignment.description,
      dueAt: assignment.dueAt,
      allowLateSubmissions: assignment.allowLateSubmissions,
      publishedAt: assignment.publishedAt,
      subject: assignment.teachingAssignment.subject,
      teacher: assignment.teachingAssignment.teacher,
      attachments: assignment.attachments,
      submission: sub
        ? {
            id: sub.id,
            status: sub.status,
            submittedAt: sub.submittedAt,
            attachments: sub.attachments,
            evaluation: sub.evaluation
              ? {
                  marksObtained: Number(sub.evaluation.marksObtained),
                  feedback: sub.evaluation.feedback,
                  evaluatedAt: sub.evaluation.evaluatedAt,
                }
              : null,
          }
        : null,
    };
  };

  isStudentEnrolledInClassroom = async (
    studentId: string,
    classroomId: string,
  ): Promise<boolean> => {
    const enrollment = await prisma.studentEnrollment.findFirst({
      where: {
        studentId,
        classroomId,
        status: "ACTIVE",
      },
      select: { id: true },
    });

    return Boolean(enrollment);
  };

  getStudentAnalyticsStats = async (
    studentId: string,
  ): Promise<StudentAnalyticsStatsDTO> => {
    const enrollment = await prisma.studentEnrollment.findFirst({
      where: { studentId, status: "ACTIVE" },
      orderBy: { createdAt: "desc" },
      select: {
        classroom: {
          select: {
            id: true,
            class: true,
            division: true,
            academicYear: {
              select: {
                id: true,
                name: true,
                startDate: true,
                endDate: true,
              },
            },
          },
        },
      },
    });

    if (!enrollment) {
      return {
        classroom: null,
        assignments: {
          total: 0,
          submitted: 0,
          evaluated: 0,
          pending: 0,
          overdue: 0,
        },
        averageMarks: null,
      };
    }

    const assignments = await prisma.assignment.findMany({
      where: {
        status: "PUBLISHED",
        teachingAssignment: {
          classroomId: enrollment.classroom.id,
        },
      },
      select: {
        dueAt: true,
        submissions: {
          where: { studentId },
          take: 1,
          select: {
            status: true,
            evaluation: {
              select: { marksObtained: true },
            },
          },
        },
      },
    });

    const now = new Date();
    let submitted = 0;
    let evaluated = 0;
    let overdue = 0;
    let marksSum = 0;
    let marksCount = 0;

    for (const assignment of assignments) {
      const sub = assignment.submissions[0];
      const isSubmitted =
        sub?.status === "SUBMITTED" || sub?.status === "EVALUATED";

      if (isSubmitted) {
        submitted++;
      } else if (assignment.dueAt && assignment.dueAt < now) {
        overdue++;
      }

      if (sub?.status === "EVALUATED") {
        evaluated++;
        if (sub.evaluation) {
          marksSum += Number(sub.evaluation.marksObtained);
          marksCount++;
        }
      }
    }

    const total = assignments.length;

    return {
      classroom: enrollment.classroom,
      assignments: {
        total,
        submitted,
        evaluated,
        pending: total - submitted,
        overdue,
      },
      averageMarks:
        marksCount > 0 ? Math.round((marksSum / marksCount) * 100) / 100 : null,
    };
  };

  getAssignmentById = async (
    id: string,
  ): Promise<AssignmentDetailDTO | null> => {
    return prisma.assignment.findUnique({
      where: { id },
      select: ASSIGNMENT_DETAIL_SELECT,
    });
  };

  isTeacherTeachingAssignment = async (
    teachingAssignmentId: string,
    teacherId: string,
  ): Promise<boolean> => {
    const teachingAssignment = await prisma.teachingAssignment.findFirst({
      where: {
        id: teachingAssignmentId,
        teacherId,
      },
      select: { id: true },
    });

    return Boolean(teachingAssignment);
  };

  createAssignment = async (
    data: CreateAssignmentRepoDTO,
  ): Promise<AssignmentDetailDTO> => {
    return prisma.assignment.create({
      data,
      select: ASSIGNMENT_DETAIL_SELECT,
    });
  };

  editAssignment = async (
    id: string,
    data: EditAssignmentRepoDTO,
  ): Promise<AssignmentDetailDTO> => {
    return prisma.assignment.update({
      where: { id },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.description !== undefined && {
          description: data.description,
        }),
        ...(data.dueAt !== undefined && { dueAt: data.dueAt }),
        ...(data.allowLateSubmissions !== undefined && {
          allowLateSubmissions: data.allowLateSubmissions,
        }),
        ...(data.status !== undefined && { status: data.status }),
        ...(data.publishedAt !== undefined && {
          publishedAt: data.publishedAt,
        }),
      },
      select: ASSIGNMENT_DETAIL_SELECT,
    });
  };
}
