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

export interface CreateAssignmentDTO {
  teacherId: string;
  teachingAssignmentId: string;
  title: string;
  description?: string | null;
  dueAt?: Date | null;
  allowLateSubmissions?: boolean;
  status?: "DRAFT" | "PUBLISHED";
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
}

export interface EditAssignmentDTO {
  title?: string;
  description?: string | null;
  dueAt?: Date | null;
  allowLateSubmissions?: boolean;
  status?: AssignmentStatus;
}

export interface EditAssignmentRepoDTO {
  title?: string;
  description?: string | null;
  dueAt?: Date | null;
  allowLateSubmissions?: boolean;
  status?: AssignmentStatus;
  publishedAt?: Date | null;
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
    status: AssignmentSubmissionStatus;
    submittedAt: Date | null;
    attachments: AssignmentAttachmentDTO[];
    evaluation: {
      marksObtained: number;
      feedback: string | null;
      evaluatedAt: Date;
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
