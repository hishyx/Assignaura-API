export interface GetTeachingAssignmentsDTO {
  schoolId?: string;
  teacherId?: string;
  subjectId?: string;
  classroomId?: string;
  classroomIds?: string[];
}

export interface CreateTeachingAssignmentDTO {
  schoolId: string;
  teacherId: string;
  subjectId: string;
  classroomId: string;
}

export interface EditTeachingAssignmentDTO {
  teacherId?: string;
  subjectId?: string;
  classroomId?: string;
}

export interface TeachingAssignmentItemDTO {
  id: string;
  schoolId: string;
  teacherId: string;
  subjectId: string;
  classroomId: string;
  createdAt: Date;
  updatedAt: Date;
  teacher: {
    id: string;
    name: string;
    email: string | null;
    profilePicUrl: string | null;
  };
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
      isCurrent: boolean;
    };
  };
}

export interface TeacherAnalyticsStatsDTO {
  teachingLoad: {
    totalAssignments: number;
    classroomsCount: number;
    subjectsCount: number;
  };
  classTeacherClassrooms: {
    id: string;
    class: string;
    division: string;
  }[];
  totalStudents: number;
  currentAcademicYear: {
    id: string;
    name: string;
    startDate: Date;
    endDate: Date;
  } | null;
}
