import { UploadFile } from "../../../../shared/application/interfaces/IStorageProvider.js";

export type AssignmentStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export type AssignmentSubmissionStatus =
  | "IN_PROGRESS"
  | "SUBMITTED"
  | "EVALUATED";

export interface GetAssignmentsDTO {
  teacherId: string;
  teachingAssignmentId?: string;
  status?: AssignmentStatus;
}

export interface AssignmentListItemDTO {
  id: string;
  teachingAssignmentId: string;
  createdBy: string;
  title: string;
  description: string | null;
  dueAt: Date | null;
  allowLateSubmissions: boolean;
  status: AssignmentStatus;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  teachingAssignment: {
    subject: {
      id: string;
      name: string;
    };
    classroom: {
      id: string;
      class: string;
      division: string;
    };
  };
  _count: {
    submissions: number;
  };
}

export interface AssignmentAttachmentDTO {
  id: string;
  fileName: string;
  fileKey: string;
  mimeType: string;
  fileSize: number;
  sequence: number;
  createdAt: Date;
}

export interface AssignmentDetailDTO {
  id: string;
  teachingAssignmentId: string;
  createdBy: string;
  title: string;
  description: string | null;
  dueAt: Date | null;
  allowLateSubmissions: boolean;
  status: AssignmentStatus;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  teachingAssignment: {
    id: string;
    schoolId: string;
    teacherId: string;
    subject: {
      id: string;
      name: string;
    };
    classroom: {
      id: string;
      class: string;
      division: string;
      academicYear: {
        id: string;
        name: string;
      };
    };
  };
  attachments: AssignmentAttachmentDTO[];
  _count: {
    submissions: number;
  };
}

export interface AssignmentAttachmentInputDTO {
  fileName: string;
  fileKey: string;
  mimeType: string;
  fileSize: number;
  sequence: number;
}

export interface AssignmentAttachmentAccessDTO {
  fileKey: string;
  assignmentStatus: AssignmentStatus;
  teacherId: string;
  classroomId: string;
}

export interface CreateAssignmentDTO {
  teacherId: string;
  teachingAssignmentId: string;
  title: string;
  description?: string | null;
  dueAt?: Date | null;
  allowLateSubmissions?: boolean;
  status?: "DRAFT" | "PUBLISHED";
  attachments?: UploadFile[];
}

export interface CreateAssignmentRepoDTO {
  teachingAssignmentId: string;
  createdBy: string;
  title: string;
  description: string | null;
  dueAt: Date | null;
  allowLateSubmissions: boolean;
  status: "DRAFT" | "PUBLISHED";
  publishedAt: Date | null;
  attachments?: AssignmentAttachmentInputDTO[];
}

export interface EditAssignmentDTO {
  title?: string;
  description?: string | null;
  dueAt?: Date | null;
  allowLateSubmissions?: boolean;
  status?: AssignmentStatus;
  attachments?: UploadFile[];
  attachmentsToRemove?: string[];
}

export interface EditAssignmentRepoDTO {
  title?: string;
  description?: string | null;
  dueAt?: Date | null;
  allowLateSubmissions?: boolean;
  status?: AssignmentStatus;
  publishedAt?: Date | null;
  attachments?: AssignmentAttachmentInputDTO[];
  attachmentsToRemove?: string[];
}

export interface StudentAssignmentListItemDTO {
  id: string;
  title: string;
  description: string | null;
  dueAt: Date | null;
  allowLateSubmissions: boolean;
  publishedAt: Date | null;
  subject: {
    id: string;
    name: string;
  };
  teacher: {
    id: string;
    name: string;
    profilePicUrl: string | null;
  };
  submission: {
    id: string;
    description: string | null;
    status: AssignmentSubmissionStatus;
    submittedAt: Date | null;
    evaluation: {
      marksObtained: number;
      feedback: string | null;
      evaluatedAt: Date;
    } | null;
  } | null;
}

export interface StudentAssignmentDetailDTO {
  id: string;
  classroomId: string;
  status: AssignmentStatus;
  title: string;
  description: string | null;
  dueAt: Date | null;
  allowLateSubmissions: boolean;
  publishedAt: Date | null;
  subject: {
    id: string;
    name: string;
  };
  teacher: {
    id: string;
    name: string;
    profilePicUrl: string | null;
  };
  attachments: AssignmentAttachmentDTO[];
  submission: {
    id: string;
    description: string | null;
    status: AssignmentSubmissionStatus;
    submittedAt: Date | null;
    attachments: AssignmentAttachmentDTO[];
    evaluation: {
      marksObtained: number;
      feedback: string | null;
      evaluatedAt: Date;
      attachments: AssignmentAttachmentDTO[];
    } | null;
  } | null;
}

export interface StudentAnalyticsStatsDTO {
  classroom: {
    id: string;
    class: string;
    division: string;
    academicYear: {
      id: string;
      name: string;
      startDate: Date;
      endDate: Date;
    };
  } | null;
  assignments: {
    total: number;
    submitted: number;
    evaluated: number;
    pending: number;
    overdue: number;
  };
  averageMarks: number | null;
}

export interface SubmissionEvaluationDTO {
  id: string;
  marksObtained: number;
  feedback: string | null;
  evaluatedBy: string;
  evaluatedAt: Date;
  publishedAt: Date | null;
  attachments: AssignmentAttachmentDTO[];
}

export interface SubmissionItemDTO {
  id: string;
  assignmentId: string;
  studentId: string;
  description: string | null;
  status: AssignmentSubmissionStatus;
  submittedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  student: {
    id: string;
    name: string;
    email: string | null;
    admissionNumber: string | null;
    profilePicUrl: string | null;
  };
  attachments: AssignmentAttachmentDTO[];
  evaluation: SubmissionEvaluationDTO | null;
}

export interface AssignmentSubmissionContextDTO {
  id: string;
  status: AssignmentStatus;
  dueAt: Date | null;
  allowLateSubmissions: boolean;
  schoolId: string;
  classroomId: string;
  existingSubmission: {
    id: string;
    description: string | null;
    status: AssignmentSubmissionStatus;
    attachments: AssignmentAttachmentDTO[];
  } | null;
}

export interface SubmitAssignmentDTO {
  assignmentId: string;
  studentId: string;
  description?: string | null;
  attachments: UploadFile[];
  attachmentsToRemove?: string[];
}

export interface SubmitAssignmentRepoDTO {
  assignmentId: string;
  studentId: string;
  description?: string | null;
  attachments: AssignmentAttachmentInputDTO[];
  attachmentsToRemove?: string[];
}

export interface SubmissionAttachmentAccessDTO {
  fileKey: string;
  teacherId: string;
  studentId: string;
}

export interface EvaluationAttachmentAccessDTO {
  fileKey: string;
  teacherId: string;
  studentId: string;
}

export interface SubmissionEvaluationTargetDTO {
  id: string;
  status: AssignmentSubmissionStatus;
  teacherId: string;
  schoolId: string;
  assignmentId: string;
  existingAttachments: AssignmentAttachmentDTO[];
}

export interface EvaluateSubmissionDTO {
  submissionId: string;
  teacherId: string;
  marksObtained: number;
  feedback?: string | null;
  publish?: boolean;
  attachments?: UploadFile[];
  attachmentsToRemove?: string[];
}

export interface EvaluateSubmissionRepoDTO {
  submissionId: string;
  evaluatedBy: string;
  marksObtained: number;
  feedback: string | null;
  publishedAt: Date | null;
  attachments?: AssignmentAttachmentInputDTO[];
  attachmentsToRemove?: string[];
}
