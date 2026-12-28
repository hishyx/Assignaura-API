import prisma from "../../../../shared/infrastructure/database/postgresConfig.js";
import {
  AssignmentAttachmentAccessDTO,
  AssignmentDetailDTO,
  AssignmentListItemDTO,
  AssignmentSubmissionContextDTO,
  CreateAssignmentRepoDTO,
  EditAssignmentRepoDTO,
  EvaluateSubmissionRepoDTO,
  EvaluationAttachmentAccessDTO,
  GetAssignmentsDTO,
  StudentAnalyticsStatsDTO,
  StudentAssignmentDetailDTO,
  StudentAssignmentListItemDTO,
  SubmissionAttachmentAccessDTO,
  SubmissionEvaluationTargetDTO,
  SubmissionItemDTO,
  SubmitAssignmentRepoDTO,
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
      schoolId: true,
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

const SUBMISSION_SELECT = {
  id: true,
  assignmentId: true,
  studentId: true,
  description: true,
  status: true,
  submittedAt: true,
  createdAt: true,
  updatedAt: true,
  student: {
    select: {
      id: true,
      name: true,
      email: true,
      admissionNumber: true,
      profilePicUrl: true,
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
  evaluation: {
    select: {
      id: true,
      marksObtained: true,
      feedback: true,
      evaluatedBy: true,
      evaluatedAt: true,
      publishedAt: true,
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
    },
  },
} as const;

type PrismaSubmissionRecord = {
  id: string;
  assignmentId: string;
  studentId: string;
  description: string | null;
  status: SubmissionItemDTO["status"];
  submittedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  student: SubmissionItemDTO["student"];
  attachments: SubmissionItemDTO["attachments"];
  evaluation: {
    id: string;
    marksObtained: { toNumber?: () => number } | number | string;
    feedback: string | null;
    evaluatedBy: string;
    evaluatedAt: Date;
    publishedAt: Date | null;
    attachments: SubmissionItemDTO["attachments"];
  } | null;
};

const toSubmissionItemDTO = (
  record: PrismaSubmissionRecord,
): SubmissionItemDTO => ({
  ...record,
  evaluation: record.evaluation
    ? {
        ...record.evaluation,
        marksObtained: Number(record.evaluation.marksObtained),
      }
    : null,
});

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
            description: true,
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
              description: sub.description,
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
            description: true,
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
            description: sub.description,
            status: sub.status,
            submittedAt: sub.submittedAt,
            attachments: sub.attachments,
            evaluation: sub.evaluation
              ? {
                  marksObtained: Number(sub.evaluation.marksObtained),
                  feedback: sub.evaluation.feedback,
                  evaluatedAt: sub.evaluation.evaluatedAt,
                  attachments: sub.evaluation.attachments,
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

  getTeacherTeachingAssignmentScope = async (
    teachingAssignmentId: string,
    teacherId: string,
  ): Promise<{ schoolId: string } | null> => {
    return prisma.teachingAssignment.findFirst({
      where: {
        id: teachingAssignmentId,
        teacherId,
      },
      select: { schoolId: true },
    });
  };

  getAttachmentAccessInfo = async (
    assignmentId: string,
    attachmentId: string,
  ): Promise<AssignmentAttachmentAccessDTO | null> => {
    const attachment = await prisma.assignmentAttachment.findFirst({
      where: {
        id: attachmentId,
        assignmentId,
      },
      select: {
        fileKey: true,
        assignment: {
          select: {
            status: true,
            teachingAssignment: {
              select: {
                teacherId: true,
                classroomId: true,
              },
            },
          },
        },
      },
    });

    if (!attachment) return null;

    return {
      fileKey: attachment.fileKey,
      assignmentStatus: attachment.assignment.status,
      teacherId: attachment.assignment.teachingAssignment.teacherId,
      classroomId: attachment.assignment.teachingAssignment.classroomId,
    };
  };

  createAssignment = async (
    data: CreateAssignmentRepoDTO,
  ): Promise<AssignmentDetailDTO> => {
    const { attachments, ...assignmentData } = data;

    return prisma.assignment.create({
      data: {
        ...assignmentData,
        ...(attachments &&
          attachments.length > 0 && {
            attachments: {
              create: attachments,
            },
          }),
      },
      select: ASSIGNMENT_DETAIL_SELECT,
    });
  };

  editAssignment = async (
    id: string,
    data: EditAssignmentRepoDTO,
  ): Promise<AssignmentDetailDTO> => {
    return prisma.$transaction(async (tx) => {
      if (data.attachmentsToRemove && data.attachmentsToRemove.length > 0) {
        await tx.assignmentAttachment.deleteMany({
          where: {
            assignmentId: id,
            id: { in: data.attachmentsToRemove },
          },
        });
      }

      if (data.attachments && data.attachments.length > 0) {
        await tx.assignmentAttachment.createMany({
          data: data.attachments.map((attachment) => ({
            assignmentId: id,
            ...attachment,
          })),
        });
      }

      return tx.assignment.update({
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
    });
  };

  getAssignmentSubmissionContext = async (
    assignmentId: string,
    studentId: string,
  ): Promise<AssignmentSubmissionContextDTO | null> => {
    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
      select: {
        id: true,
        status: true,
        dueAt: true,
        allowLateSubmissions: true,
        teachingAssignment: {
          select: {
            schoolId: true,
            classroomId: true,
          },
        },
        submissions: {
          where: { studentId },
          take: 1,
          select: {
            id: true,
            description: true,
            status: true,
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
          },
        },
      },
    });

    if (!assignment) return null;

    return {
      id: assignment.id,
      status: assignment.status,
      dueAt: assignment.dueAt,
      allowLateSubmissions: assignment.allowLateSubmissions,
      schoolId: assignment.teachingAssignment.schoolId,
      classroomId: assignment.teachingAssignment.classroomId,
      existingSubmission: assignment.submissions[0] ?? null,
    };
  };

  upsertSubmission = async (
    data: SubmitAssignmentRepoDTO,
  ): Promise<SubmissionItemDTO> => {
    const submission = await prisma.$transaction(async (tx) => {
      const upserted = await tx.assignmentSubmission.upsert({
        where: {
          assignmentId_studentId: {
            assignmentId: data.assignmentId,
            studentId: data.studentId,
          },
        },
        create: {
          assignmentId: data.assignmentId,
          studentId: data.studentId,
          description: data.description ?? null,
          status: "SUBMITTED",
          submittedAt: new Date(),
        },
        update: {
          ...(data.description !== undefined && {
            description: data.description,
          }),
          status: "SUBMITTED",
          submittedAt: new Date(),
        },
        select: { id: true },
      });

      if (data.attachmentsToRemove && data.attachmentsToRemove.length > 0) {
        await tx.assignmentSubmissionAttachment.deleteMany({
          where: {
            submissionId: upserted.id,
            id: { in: data.attachmentsToRemove },
          },
        });
      }

      if (data.attachments.length > 0) {
        await tx.assignmentSubmissionAttachment.createMany({
          data: data.attachments.map((attachment) => ({
            submissionId: upserted.id,
            ...attachment,
          })),
        });
      }

      return tx.assignmentSubmission.findUniqueOrThrow({
        where: { id: upserted.id },
        select: SUBMISSION_SELECT,
      });
    });

    return toSubmissionItemDTO(submission);
  };

  getAssignmentSubmissions = async (
    assignmentId: string,
  ): Promise<SubmissionItemDTO[]> => {
    const submissions = await prisma.assignmentSubmission.findMany({
      where: { assignmentId },
      select: SUBMISSION_SELECT,
      orderBy: [{ submittedAt: "desc" }, { createdAt: "desc" }],
    });

    return submissions.map(toSubmissionItemDTO);
  };

  getSubmissionAttachmentAccessInfo = async (
    assignmentId: string,
    submissionId: string,
    attachmentId: string,
  ): Promise<SubmissionAttachmentAccessDTO | null> => {
    const attachment = await prisma.assignmentSubmissionAttachment.findFirst({
      where: {
        id: attachmentId,
        submissionId,
        submission: {
          assignmentId,
        },
      },
      select: {
        fileKey: true,
        submission: {
          select: {
            studentId: true,
            assignment: {
              select: {
                teachingAssignment: {
                  select: {
                    teacherId: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!attachment) return null;

    return {
      fileKey: attachment.fileKey,
      studentId: attachment.submission.studentId,
      teacherId: attachment.submission.assignment.teachingAssignment.teacherId,
    };
  };

  getEvaluationAttachmentAccessInfo = async (
    submissionId: string,
    attachmentId: string,
  ): Promise<EvaluationAttachmentAccessDTO | null> => {
    const attachment = await prisma.assignmentEvaluationAttachment.findFirst({
      where: {
        id: attachmentId,
        evaluation: {
          submissionId,
        },
      },
      select: {
        fileKey: true,
        evaluation: {
          select: {
            submission: {
              select: {
                studentId: true,
                assignment: {
                  select: {
                    teachingAssignment: {
                      select: {
                        teacherId: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!attachment) return null;

    return {
      fileKey: attachment.fileKey,
      studentId: attachment.evaluation.submission.studentId,
      teacherId:
        attachment.evaluation.submission.assignment.teachingAssignment
          .teacherId,
    };
  };

  getSubmissionEvaluationTarget = async (
    submissionId: string,
  ): Promise<SubmissionEvaluationTargetDTO | null> => {
    const submission = await prisma.assignmentSubmission.findUnique({
      where: { id: submissionId },
      select: {
        id: true,
        status: true,
        assignmentId: true,
        assignment: {
          select: {
            teachingAssignment: {
              select: { teacherId: true, schoolId: true },
            },
          },
        },
        evaluation: {
          select: {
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
          },
        },
      },
    });

    if (!submission) return null;

    return {
      id: submission.id,
      status: submission.status,
      assignmentId: submission.assignmentId,
      schoolId: submission.assignment.teachingAssignment.schoolId,
      teacherId: submission.assignment.teachingAssignment.teacherId,
      existingAttachments: submission.evaluation?.attachments ?? [],
    };
  };

  evaluateSubmission = async (
    data: EvaluateSubmissionRepoDTO,
  ): Promise<SubmissionItemDTO> => {
    const updated = await prisma.$transaction(async (tx) => {
      const now = new Date();

      const evaluation = await tx.assignmentEvaluation.upsert({
        where: { submissionId: data.submissionId },
        create: {
          submissionId: data.submissionId,
          evaluatedBy: data.evaluatedBy,
          marksObtained: data.marksObtained,
          feedback: data.feedback,
          evaluatedAt: now,
          publishedAt: data.publishedAt,
        },
        update: {
          evaluatedBy: data.evaluatedBy,
          marksObtained: data.marksObtained,
          feedback: data.feedback,
          evaluatedAt: now,
          publishedAt: data.publishedAt,
        },
        select: { id: true },
      });

      if (data.attachmentsToRemove && data.attachmentsToRemove.length > 0) {
        await tx.assignmentEvaluationAttachment.deleteMany({
          where: {
            evaluationId: evaluation.id,
            id: { in: data.attachmentsToRemove },
          },
        });
      }

      if (data.attachments && data.attachments.length > 0) {
        await tx.assignmentEvaluationAttachment.createMany({
          data: data.attachments.map((attachment) => ({
            evaluationId: evaluation.id,
            ...attachment,
          })),
        });
      }

      return tx.assignmentSubmission.update({
        where: { id: data.submissionId },
        data: { status: "EVALUATED" },
        select: SUBMISSION_SELECT,
      });
    });

    return toSubmissionItemDTO(updated);
  };
}
